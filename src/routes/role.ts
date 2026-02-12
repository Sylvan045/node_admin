import express from 'express';
import { getConnection } from '../config/database';
import { authenticateToken } from '../middleware/auth';
import { success, error, paginate } from '../utils/response';
import { Logger } from '../utils/logger';

const router = express.Router();

// 定义角色接口
interface Role {
  id: number;
  name: string;
  code: string;
  description: string;
  status: number;
  created_at: string;
  updated_at: string;
}

// 获取角色列表
router.get('/role/list', authenticateToken, async (req, res) => {
  try {
    const { page = 1, size = 10, name, code, status } = req.query;
    const connection = await getConnection();

    let whereClause = 'WHERE 1=1';
    const params: any[] = [];

    if (name) {
      whereClause += ' AND name LIKE ?';
      params.push(`%${name}%`);
    }

    if (code) {
      whereClause += ' AND code LIKE ?';
      params.push(`%${code}%`);
    }

    if (status !== undefined && status !== '') {
      whereClause += ' AND status = ?';
      params.push(status);
    }

    const [countRows] = await connection.execute(`SELECT COUNT(*) as total FROM roles ${whereClause}`, params);
    const total = (countRows as any[])[0].total;

    // 获取分页数据
    const offset = (Number(page) - 1) * Number(size);
    const [rows] = await connection.execute(
      `SELECT id, name, code, description, status, created_at as createTime, updated_at as updateTime 
       FROM roles ${whereClause} 
       ORDER BY created_at DESC 
       LIMIT ${Number(size)} OFFSET ${offset}`,
      params
    );

    const roles = rows as Role[];

    res.json({
      code: 200,
      message: '获取成功',
      total,
      page: Number(page),
      size: Number(size),
      data: roles
    });
  } catch (err) {
    Logger.error('获取角色列表失败:', err);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 获取角色详情 - 改为查询参数
router.get('/role', authenticateToken, async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json(error('角色ID不能为空', 400));
    }

    const connection = getConnection();
    const [rows] = await connection.execute('SELECT * FROM roles WHERE id = ? AND status != 0', [id]);

    const roles = rows as any[];
    if (roles.length === 0) {
      return res.status(404).json(error('角色不存在', 404));
    }

    const role = roles[0];
    res.json(
      success({
        id: role.id,
        name: role.name,
        code: role.code,
        description: role.description,
        status: role.status
      })
    );
  } catch (err) {
    Logger.error('获取角色详情失败', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 创建角色
router.post('/role', authenticateToken, async (req, res) => {
  try {
    const { name, code, description, status = 1 } = req.body;

    if (!name || !code) {
      return res.status(400).json({
        code: 400,
        message: '角色名称和编码不能为空',
        data: null
      });
    }

    const connection = getConnection();

    // 检查角色编码是否已存在
    const [existingRows] = await connection.execute('SELECT id FROM roles WHERE code = ?', [code]);

    if ((existingRows as any[]).length > 0) {
      return res.status(400).json({
        code: 400,
        message: '角色编码已存在',
        data: null
      });
    }

    // 插入新角色
    const [result] = await connection.execute('INSERT INTO roles (name, code, description, status) VALUES (?, ?, ?, ?)', [name, code, description, status]);

    const insertId = (result as any).insertId;

    res.json({
      code: 200,
      message: '创建成功',
      data: { id: insertId }
    });

    Logger.info('角色创建成功', { id: insertId, name, code });
  } catch (err) {
    Logger.error('创建角色失败:', err);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 更新角色 - 改为请求体参数
router.put('/role', authenticateToken, async (req, res) => {
  try {
    const { id, name, code, description, status } = req.body;

    if (!id) {
      return res.status(400).json(error('角色ID不能为空', 400));
    }

    if (!name || !code) {
      return res.status(400).json(error('角色名称和编码不能为空', 400));
    }

    const connection = getConnection();

    const [existingRows] = await connection.execute('SELECT id FROM roles WHERE id = ? AND status != 0', [id]);
    if ((existingRows as any[]).length === 0) {
      return res.status(404).json(error('角色不存在', 404));
    }

    const [duplicateRows] = await connection.execute('SELECT id FROM roles WHERE code = ? AND id != ? AND status != 0', [code, id]);
    if ((duplicateRows as any[]).length > 0) {
      return res.status(400).json(error('角色编码已存在', 400));
    }

    await connection.execute('UPDATE roles SET name = ?, code = ?, description = ?, status = ?, updated_at = NOW() WHERE id = ?', [name, code, description, status, id]);

    res.json(success(null, '更新成功'));
  } catch (err) {
    Logger.error('更新角色失败', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 删除角色 - 改为请求体参数
router.delete('/role', authenticateToken, async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json(error('角色ID不能为空', 400));
    }

    const connection = getConnection();

    const [existingRows] = await connection.execute('SELECT id FROM roles WHERE id = ? AND status != 0', [id]);
    if ((existingRows as any[]).length === 0) {
      return res.status(404).json(error('角色不存在', 404));
    }

    const [userRows] = await connection.execute('SELECT id FROM users WHERE role_id = ? AND status != 0', [id]);
    if ((userRows as any[]).length > 0) {
      return res.status(400).json(error('该角色下还有用户，无法删除', 400));
    }

    await connection.beginTransaction();

    try {
      await connection.execute('DELETE FROM role_menus WHERE role_id = ?', [id]);
      await connection.execute('UPDATE roles SET status = 0, updated_at = NOW() WHERE id = ?', [id]);
      await connection.commit();

      res.json(success(null, '删除成功'));
    } catch (err) {
      await connection.rollback();
      throw err;
    }
  } catch (err) {
    Logger.error('删除角色失败', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 获取角色菜单权限 - 改为查询参数
router.get('/role/menus', authenticateToken, async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json(error('角色ID不能为空', 400));
    }

    const connection = getConnection();

    const [roleRows] = await connection.execute('SELECT id FROM roles WHERE id = ? AND status != 0', [id]);
    if ((roleRows as any[]).length === 0) {
      return res.status(404).json(error('角色不存在', 404));
    }

    const [rows] = await connection.execute('SELECT menu_id FROM role_menus WHERE role_id = ?', [id]);
    const menuIds = (rows as any[]).map((row) => row.menu_id);

    res.json(success(menuIds));
  } catch (err) {
    Logger.error('获取角色菜单权限失败', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 为角色分配菜单权限 - 修改为请求体携带ID
router.post('/role/menus', authenticateToken, async (req, res) => {
  try {
    const { id: roleId, menuIds } = req.body;

    if (!roleId) {
      return res.status(400).json({
        code: 400,
        message: '角色ID不能为空',
        data: null
      });
    }

    const connection = getConnection();

    // 检查角色是否存在
    const [roleRows] = await connection.execute('SELECT id FROM roles WHERE id = ?', [roleId]);

    if ((roleRows as any[]).length === 0) {
      return res.status(404).json({
        code: 404,
        message: '角色不存在',
        data: null
      });
    }

    await connection.beginTransaction();

    try {
      // 先删除该角色的所有菜单权限
      await connection.execute('DELETE FROM role_menus WHERE role_id = ?', [roleId]);

      // 批量插入新的菜单权限
      if (menuIds && menuIds.length > 0) {
        const placeholders = menuIds.map(() => '(?, ?)').join(', ');
        const values = menuIds.flatMap((menuId: number) => [roleId, menuId]);
        await connection.execute(`INSERT INTO role_menus (role_id, menu_id) VALUES ${placeholders}`, values);
      }

      await connection.commit();

      res.json({
        code: 200,
        message: '分配成功',
        data: null
      });

      Logger.info('角色菜单权限分配成功', { roleId, menuIds });
    } catch (error) {
      await connection.rollback();
      throw error;
    }
  } catch (err) {
    Logger.error('分配角色菜单权限失败:', err);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 获取所有角色(用于下拉选择)
router.get('/role/all/list', authenticateToken, async (req, res) => {
  try {
    const connection = getConnection();

    const [rows] = await connection.execute('SELECT id, name, code FROM roles WHERE status = 1 ORDER BY created_at DESC');

    res.json({
      code: 200,
      message: '获取成功',
      data: rows
    });
  } catch (err) {
    Logger.error('获取角色列表失败:', err);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

export default router;
