import express from 'express';
import { getConnection } from '../config/database';
import { authenticateToken } from '../middleware/auth';
import { success, error, paginate } from '../utils/response';
import { Logger } from '../utils/logger';
import { hashPassword } from '../utils/password';

const router = express.Router();

// 获取人员列表（分页）
router.get('/list', authenticateToken, async (req, res) => {
  try {
    const { page = 1, size = 10, deptId, keyword } = req.query;

    const connection = getConnection();

    // 构建查询条件
    let whereClause = 'WHERE u.status = 1';
    const queryParams: any[] = [];

    // 部门筛选
    if (deptId && deptId !== '0') {
      whereClause += ' AND u.dept_id = ?';
      queryParams.push(Number(deptId));
    }

    // 关键词搜索（姓名、手机号）
    if (keyword) {
      whereClause += ' AND (u.name LIKE ? OR u.phone LIKE ?)';
      queryParams.push(`%${keyword}%`, `%${keyword}%`);
    }

    // 获取总数
    const countSql = `
      SELECT COUNT(*) as total 
      FROM users u 
      LEFT JOIN departments d ON u.dept_id = d.id 
      ${whereClause}
    `;
    const [countRows] = await connection.execute(countSql, queryParams);
    const total = (countRows as any[])[0].total;

    const offset = (Number(page) - 1) * Number(size);
    const listSql = `
      SELECT 
        u.id,
        u.username,
        u.name,
        u.email,
        u.phone,
        u.avatar,
        u.dept_id as deptId,
        d.name as deptName,
        u.status,
        u.created_at as createTime,
        u.updated_at as updateTime,
        GROUP_CONCAT(r.name) as roleNames,
        GROUP_CONCAT(r.id) as roleIds
      FROM users u 
      LEFT JOIN departments d ON u.dept_id = d.id 
      LEFT JOIN user_roles ur ON u.id = ur.user_id
      LEFT JOIN roles r ON ur.role_id = r.id AND r.status = 1
      ${whereClause}
      GROUP BY u.id
      ORDER BY u.created_at DESC 
      LIMIT ${Number(size)} OFFSET ${offset}
    `;

    const [rows] = await connection.execute(listSql, queryParams);

    const processedRows = (rows as any[]).map((row) => ({
      ...row,
      roleNames: row.roleNames ? row.roleNames.split(',') : [],
      roleIds: row.roleIds ? row.roleIds.split(',').map(Number) : []
    }));

    res.json({
      code: 200,
      message: '获取成功',
      total,
      page: Number(page),
      size: Number(size),
      data: processedRows
    });
  } catch (err) {
    Logger.error('获取人员列表错误:', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 获取人员详情
router.get('/detail', authenticateToken, async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json(error('人员ID不能为空', 400));
    }

    const connection = getConnection();
    const [rows] = await connection.execute(
      `
      SELECT 
        u.id,
        u.username,
        u.name,
        u.email,
        u.phone,
        u.avatar,
        u.dept_id as deptId,
        d.name as deptName,
        u.status,
        u.created_at as create_time,
        u.updated_at as update_time
      FROM users u 
      LEFT JOIN departments d ON u.dept_id = d.id 
      WHERE u.id = ?
    `,
      [Number(id)]
    );

    const users = rows as any[];
    if (users.length === 0) {
      return res.status(404).json(error('人员不存在', 404));
    }

    res.json(success(users[0], '获取成功'));
  } catch (err) {
    Logger.error('获取人员详情错误:', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 创建人员
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { username, name, email, phone, deptId, status = 1, roleIds } = req.body;

    if (!username || !name) {
      return res.status(400).json(error('用户名和姓名不能为空', 400));
    }

    if (!roleIds || roleIds.length === 0) {
      return res.status(400).json(error('请选择至少一个角色', 400));
    }

    const connection = getConnection();

    // 开启事务
    await connection.beginTransaction();

    try {
      const [existingUsers] = await connection.execute('SELECT id FROM users WHERE username = ?', [username]);

      if ((existingUsers as any[]).length > 0) {
        await connection.rollback();
        return res.status(400).json(error('用户名已存在', 400));
      }

      const defaultPassword = await hashPassword('123456');

      const [result] = await connection.execute(
        `
        INSERT INTO users (username, password, name, email, phone, dept_id, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `,
        [username, defaultPassword, name, email || null, phone || null, deptId || null, status]
      );

      const insertResult = result as any;
      const userId = insertResult.insertId;

      // 分配角色
      for (const roleId of roleIds) {
        await connection.execute('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [userId, roleId]);
      }

      await connection.commit();
      Logger.info('创建人员成功', { id: userId, username, name, roleIds });

      res.json(success({ id: userId }, '创建成功'));
    } catch (err) {
      await connection.rollback();
      throw err;
    }
  } catch (err) {
    Logger.error('创建人员错误:', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 更新人员
router.put('/', authenticateToken, async (req, res) => {
  try {
    const { id, username, name, email, phone, deptId, status, roleIds } = req.body;

    if (!id) {
      return res.status(400).json(error('人员ID不能为空', 400));
    }

    if (!username || !name) {
      return res.status(400).json(error('用户名和姓名不能为空', 400));
    }

    if (!roleIds || roleIds.length === 0) {
      return res.status(400).json(error('请选择至少一个角色', 400));
    }

    const connection = getConnection();

    await connection.beginTransaction();

    try {
      const [existingUsers] = await connection.execute('SELECT id FROM users WHERE username = ? AND id != ?', [username, id]);

      if ((existingUsers as any[]).length > 0) {
        await connection.rollback();
        return res.status(400).json(error('用户名已被其他用户使用', 400));
      }

      const [result] = await connection.execute(
        `
        UPDATE users 
        SET username = ?, name = ?, email = ?, phone = ?, dept_id = ?, status = ?, updated_at = NOW()
        WHERE id = ?
      `,
        [username, name, email || null, phone || null, deptId || null, status, id]
      );

      const updateResult = result as any;
      if (updateResult.affectedRows === 0) {
        await connection.rollback();
        return res.status(404).json(error('人员不存在', 404));
      }

      await connection.execute('DELETE FROM user_roles WHERE user_id = ?', [id]);

      for (const roleId of roleIds) {
        await connection.execute('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [id, roleId]);
      }

      await connection.commit();
      Logger.info('更新人员成功', { id, username, name, roleIds });
      res.json(success(null, '更新成功'));
    } catch (err) {
      await connection.rollback();
      throw err;
    }
  } catch (err) {
    Logger.error('更新人员错误:', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 删除人员
router.delete('/', authenticateToken, async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json(error('人员ID不能为空', 400));
    }

    const connection = getConnection();

    //
    const [result] = await connection.execute('UPDATE users SET status = 0, updated_at = NOW() WHERE id = ?', [id]);

    const deleteResult = result as any;
    if (deleteResult.affectedRows === 0) {
      return res.status(404).json(error('人员不存在', 404));
    }

    Logger.info('删除人员成功', { id });
    res.json(success(null, '删除成功'));
  } catch (err) {
    Logger.error('删除人员错误:', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

export default router;
