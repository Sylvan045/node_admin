import express from 'express';
import { getConnection } from '../config/database';
import { authenticateToken } from '../middleware/auth';
import { comparePassword } from '../utils/password';
import { success, error, paginate } from '../utils/response';
import { Logger } from '../utils/logger';
import { buildMenuTree } from '../utils/menu';
import jwt, { SignOptions } from 'jsonwebtoken';

// 定义用户接口
interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  dept_id: number;
  status: number;
}

const router = express.Router();

// 用户登录
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json(error('用户名和密码不能为空', 400));
    }

    const connection = getConnection();
    const [rows] = await connection.execute('SELECT * FROM users WHERE username = ? AND status = 1', [username]);

    const users = rows as any[];
    if (users.length === 0) {
      Logger.warn(`登录失败: 用户名不存在`, { username });
      return res.status(400).json(error('用户名或密码错误', 400));
    }

    const user = users[0];
    const isValidPassword = await comparePassword(password, user.password);

    if (!isValidPassword) {
      Logger.warn(`登录失败: 密码错误`, { username });
      return res.status(400).json(error('用户名或密码错误', 400));
    }

    // 检查环境变量
    const jwtSecret = process.env.JWT_SECRET;
    const jwtExpiresIn = process.env.JWT_EXPIRES_IN;

    if (!jwtSecret) {
      Logger.error('JWT_SECRET 环境变量未设置');
      return res.status(500).json(error('服务器内部错误', 500));
    }

    const token = (jwt as any).sign({ userId: user.id, username: user.username }, jwtSecret, { expiresIn: jwtExpiresIn || '24h' });

    Logger.info(`用户登录成功`, { username, userId: user.id });
    res.json(success({ token }, '登录成功'));
  } catch (err) {
    Logger.error('登录错误:', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 获取用户信息
router.get('/info', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const connection = getConnection();

    // 获取用户基本信息
    const [users] = await connection.execute('SELECT id, username, name, email, phone, avatar, dept_id, status FROM users WHERE id = ?', [userId]);

    const userList = users as User[];

    if (userList.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在',
        data: null
      });
    }

    const user = userList[0];

    // 获取用户权限
    const [permRows] = await connection.execute(
      `SELECT DISTINCT m.permission 
       FROM user_roles ur 
       JOIN role_menus rm ON ur.role_id = rm.role_id 
       JOIN menus m ON rm.menu_id = m.id 
       WHERE ur.user_id = ? AND m.permission IS NOT NULL AND m.permission != ''`,
      [userId]
    );

    const permissions = (permRows as any[]).map((row) => row.permission);

    res.json({
      code: 200,
      message: '获取成功',
      data: {
        user,
        permissions
      }
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 获取用户列表
router.get('/list', authenticateToken, async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);

    const connection = getConnection();

    // 获取总数
    const [countRows] = await connection.execute('SELECT COUNT(*) as total FROM users WHERE status = 1');
    const total = (countRows as any[])[0].total;

    // 获取用户列表
    const [userRows] = await connection.execute(
      `SELECT id, username, name, email, phone, avatar, status, 
              created_at as createTime, updated_at as updateTime 
       FROM users 
       WHERE status = 1 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`,
      [Number(pageSize), offset]
    );

    res.json({
      code: 200,
      message: '获取成功',
      data: {
        list: userRows,
        total,
        page: Number(page),
        pageSize: Number(pageSize)
      }
    });
  } catch (error) {
    console.error('获取用户列表错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 获取用户动态路由
router.get('/routes', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const connection = getConnection();

    // 获取用户角色权限
    const [roleRows] = await connection.execute(
      `SELECT DISTINCT r.code as role_code
       FROM user_roles ur 
       JOIN roles r ON ur.role_id = r.id 
       WHERE ur.user_id = ? AND r.status = 1`,
      [userId]
    );

    const roles = (roleRows as any[]).map((row) => row.role_code);

    // 超级管理员返回所有菜单
    let menuQuery = '';
    let queryParams: any[] = [];

    if (roles.includes('admin')) {
      // 管理员获取所有启用的菜单
      menuQuery = `
        SELECT id, name, path, component, permission, icon, title, type,
               parent_id as parentId, sort, status
        FROM menus 
        WHERE status = 1 
        ORDER BY sort ASC, id ASC
      `;
    } else {
      // 普通用户根据角色菜单关联获取菜单
      menuQuery = `
        SELECT DISTINCT m.id, m.name, m.path, m.component, m.permission, 
               m.icon, m.title, m.type, m.parent_id as parentId, m.sort, m.status
        FROM menus m
        JOIN role_menus rm ON m.id = rm.menu_id
        JOIN user_roles ur ON rm.role_id = ur.role_id
        WHERE ur.user_id = ? AND m.status = 1
        ORDER BY m.sort ASC, m.id ASC
      `;
      queryParams = [userId];
    }

    const [menuRows] = await connection.execute(menuQuery, queryParams);
    const menus = menuRows as any[];

    // 构建树形结构
    const buildMenuTree = (menus: any[], parentId = 0): any[] => {
      return menus
        .filter((menu) => menu.parentId === parentId)
        .map((menu) => ({
          id: menu.id,
          name: menu.name,
          path: menu.path,
          component: menu.component,
          permission: menu.permission,
          type: menu.type,
          meta: {
            title: menu.title,
            icon: menu.icon,
            sort: menu.sort
          },
          children: buildMenuTree(menus, menu.id)
        }))
        .filter((menu) => menu.path || menu.children.length > 0);
    };

    const menuTree = buildMenuTree(menus);

    res.json({
      code: 200,
      message: '获取成功',
      data: menuTree
    });
  } catch (err) {
    console.error('获取路由失败:', err);
    Logger.error('获取用户路由失败', err);
    res.status(500).json(error('获取路由失败'));
  }
});

export default router;

// 获取用户菜单权限
router.get('/menus', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const connection = getConnection();

    // 通过用户ID获取角色
    const [rows] = await connection.execute(
      `
      SELECT DISTINCT m.id, m.name, m.path, m.component, m.permission, 
             m.icon, m.title, m.type, m.parent_id as parentId, 
             m.sort, m.status, m.created_at as createTime
      FROM menus m
      INNER JOIN role_menus rm ON m.id = rm.menu_id
      INNER JOIN user_roles ur ON rm.role_id = ur.role_id
      WHERE ur.user_id = ? AND m.status = 1
      ORDER BY m.sort ASC, m.id ASC
    `,
      [userId]
    );

    const menus = rows as any[];
    const menuTree = buildMenuTree(menus);

    res.json({
      code: 200,
      message: '获取成功',
      data: menuTree
    });
  } catch (error) {
    console.error('获取用户菜单错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});
