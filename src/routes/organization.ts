import express from 'express';
import { getConnection } from '../config/database';
import { authenticateToken } from '../middleware/auth';
import { success, error } from '../utils/response';
import { Logger } from '../utils/logger';

const router = express.Router();

// 获取组织架构树形数据
router.get('/tree', authenticateToken, async (req, res) => {
  try {
    const { parentId } = req.query;
    const connection = getConnection();

    let sql = `
      SELECT 
        id,
        name,
        parent_id as parentId,
        sort,
        status,
        created_at as createdAt,
        updated_at as updatedAt,
        (SELECT COUNT(*) FROM departments d2 WHERE d2.parent_id = d.id) as childCount
      FROM departments d
      WHERE status = 1
    `;

    const params: any[] = [];

    if (parentId !== undefined) {
      sql += ' AND parent_id = ?';
      params.push(parentId);
    }

    sql += ' ORDER BY sort ASC, id ASC';

    const [rows] = await connection.execute(sql, params);

    if (parentId === undefined) {
      const treeData = buildTree(rows as any[], 0);
      res.json(success(treeData, '获取成功'));
    } else {
      res.json(success(rows, '获取成功'));
    }
  } catch (err) {
    Logger.error('获取组织架构树形数据错误:', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

router.get('/list', authenticateToken, async (req, res) => {
  try {
    const { name, status } = req.query;
    const connection = getConnection();

    let sql = `
      SELECT 
        d.id,
        d.name,
        d.parent_id as parentId,
        d.sort,
        d.status,
        d.created_at as createdAt,
        d.updated_at as updatedAt,
        pd.name as parentName,
        (SELECT COUNT(*) FROM departments d2 WHERE d2.parent_id = d.id) as childCount
      FROM departments d
      LEFT JOIN departments pd ON d.parent_id = pd.id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (name) {
      sql += ' AND d.name LIKE ?';
      params.push(`%${name}%`);
    }

    if (status !== undefined) {
      sql += ' AND d.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY d.sort ASC, d.id ASC';

    const [rows] = await connection.execute(sql, params);
    res.json(success(rows, '获取成功'));
  } catch (err) {
    Logger.error('获取组织架构列表错误:', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 创建组织
router.post('/create', authenticateToken, async (req, res) => {
  try {
    const { name, parentId = 0, sort = 0, status = 1, description } = req.body;

    if (!name) {
      return res.status(400).json(error('组织名称不能为空', 400));
    }

    const connection = getConnection();

    // 检查同级是否同名
    const [existing] = await connection.execute('SELECT id FROM departments WHERE name = ? AND parent_id = ?', [name, parentId]);

    if ((existing as any[]).length > 0) {
      return res.status(400).json(error('同级组织名称不能重复', 400));
    }

    const [result] = await connection.execute(
      `INSERT INTO departments (name, parent_id, sort, status, description) 
       VALUES (?, ?, ?, ?, ?)`,
      [name, parentId, sort, status, description]
    );

    Logger.info('创建组织成功', { name, parentId, userId: (req as any).user.userId });
    res.json(success({ id: (result as any).insertId }, '创建成功'));
  } catch (err) {
    Logger.error('创建组织错误:', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 更新组织
router.put('/update', authenticateToken, async (req, res) => {
  try {
    const { id, name, parentId, sort, status, description } = req.body;

    if (!id || !name) {
      return res.status(400).json(error('ID和组织名称不能为空', 400));
    }

    const connection = getConnection();

    const [existing] = await connection.execute('SELECT id FROM departments WHERE id = ?', [id]);

    if ((existing as any[]).length === 0) {
      return res.status(404).json(error('组织不存在', 404));
    }

    if (parentId === id) {
      return res.status(400).json(error('不能设置自己为父级组织', 400));
    }

    const [duplicate] = await connection.execute('SELECT id FROM departments WHERE name = ? AND parent_id = ? AND id != ?', [name, parentId, id]);

    if ((duplicate as any[]).length > 0) {
      return res.status(400).json(error('同级组织名称不能重复', 400));
    }

    await connection.execute(
      `UPDATE departments 
       SET name = ?, parent_id = ?, sort = ?, status = ?, description = ?, updated_at = NOW()
       WHERE id = ?`,
      [name, parentId, sort, status, description, id]
    );

    Logger.info('更新组织成功', { id, name, userId: (req as any).user.userId });
    res.json(success(null, '更新成功'));
  } catch (err) {
    Logger.error('更新组织错误:', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 删除组织
router.delete('/delete', authenticateToken, async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json(error('ID不能为空', 400));
    }

    const connection = getConnection();

    const [children] = await connection.execute('SELECT id FROM departments WHERE parent_id = ?', [id]);

    if ((children as any[]).length > 0) {
      return res.status(400).json(error('存在子组织，无法删除', 400));
    }

    const [users] = await connection.execute('SELECT id FROM users WHERE dept_id = ?', [id]);

    if ((users as any[]).length > 0) {
      return res.status(400).json(error('存在关联用户，无法删除', 400));
    }

    await connection.execute('DELETE FROM departments WHERE id = ?', [id]);

    Logger.info('删除组织成功', { id, userId: (req as any).user.userId });
    res.json(success(null, '删除成功'));
  } catch (err) {
    Logger.error('删除组织错误:', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 获取组织详情
router.get('/detail', authenticateToken, async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json(error('ID不能为空', 400));
    }

    const connection = getConnection();

    const [rows] = await connection.execute(
      `SELECT 
        d.id,
        d.name,
        d.parent_id as parentId,
        d.sort,
        d.status,
        d.description,
        d.created_at as createdAt,
        d.updated_at as updatedAt,
        pd.name as parentName
       FROM departments d
       LEFT JOIN departments pd ON d.parent_id = pd.id
       WHERE d.id = ?`,
      [id]
    );

    const departments = rows as any[];

    if (departments.length === 0) {
      return res.status(404).json(error('组织不存在', 404));
    }

    res.json(success(departments[0], '获取成功'));
  } catch (err) {
    Logger.error('获取组织详情错误:', err);
    res.status(500).json(error('服务器内部错误', 500));
  }
});

// 构建树形结构的辅助函数
function buildTree(flatData: any[], parentId = 0): any[] {
  const tree: any[] = [];

  flatData.forEach((item) => {
    if (item.parentId === parentId) {
      const children = buildTree(flatData, item.id);
      if (children.length > 0) {
        item.children = children;
        item.isLeaf = false;
      } else {
        item.isLeaf = true;
      }
      tree.push(item);
    }
  });

  return tree;
}

export default router;
