import express from 'express';
import { getConnection } from '../config/database';
import { authenticateToken } from '../middleware/auth';
import { buildMenuTree } from '../utils/menu'; // 添加这行导入

const router = express.Router();

// 获取菜单列表
router.get('/menu/list', authenticateToken, async (req, res) => {
  try {
    const connection = getConnection();

    const [rows] = await connection.execute(
      `SELECT id, name, path, component, permission, icon, title, type, parent_id as parentId, 
              sort, status, created_at as createTime 
       FROM menus 
       WHERE status = 1 
       ORDER BY sort ASC, id ASC`
    );

    const menus = rows as any[];

    // 构建树
    const menuTree = buildMenuTree(menus);

    res.json({
      code: 200,
      message: '获取成功',
      data: menuTree
    });
  } catch (error) {
    console.error('获取菜单列表错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 获取菜单详情
router.get('/menu', authenticateToken, async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({
        code: 400,
        message: '菜单ID不能为空',
        data: null
      });
    }

    const connection = getConnection();
    const [rows] = await connection.execute('SELECT * FROM menus WHERE id = ? AND status != 0', [id]);

    const menus = rows as any[];
    if (menus.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '菜单不存在',
        data: null
      });
    }

    const menu = menus[0];
    res.json({
      code: 200,
      message: '获取成功',
      data: {
        id: menu.id,
        name: menu.name,
        path: menu.path,
        component: menu.component,
        permission: menu.permission,
        icon: menu.icon,
        title: menu.title,
        type: menu.type,
        parentId: menu.parent_id,
        sort: menu.sort,
        status: menu.status
      }
    });
  } catch (error) {
    console.error('获取菜单详情错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 创建菜单
router.post('/menu', authenticateToken, async (req, res) => {
  try {
    let { name, path, component, permission, icon, title, type = 'menu', parentId = 0, sort = 0, status = 1 } = req.body;

    // 参数验证
    if (!title) {
      return res.status(400).json({
        code: 400,
        message: '菜单标题不能为空',
        data: null
      });
    }

    // 验证菜单类型
    if (!['directory', 'menu', 'button'].includes(type)) {
      return res.status(400).json({
        code: 400,
        message: '菜单类型无效',
        data: null
      });
    }

    if (type === 'directory') {
      if (!component) {
        component = 'Layout';
      }
    } else if (type === 'menu') {
      if (!component) {
        component = '';
      }
      if (!name) {
        return res.status(400).json({
          code: 400,
          message: '菜单类型必须填写路由名称',
          data: null
        });
      }
    } else if (type === 'button') {
      if (!name) name = '';
      if (!path) path = '';
      if (!component) component = '';
      if (!permission) {
        return res.status(400).json({
          code: 400,
          message: '按钮类型必须填写权限标识',
          data: null
        });
      }
    }

    const connection = getConnection();

    if (name) {
      const [existingRows] = await connection.execute('SELECT id FROM menus WHERE name = ? AND status != 0', [name]);

      if ((existingRows as any[]).length > 0) {
        return res.status(400).json({
          code: 400,
          message: '菜单名称已存在',
          data: null
        });
      }
    }

    // 插入新菜单
    const [result] = await connection.execute(
      `INSERT INTO menus (name, path, component, permission, icon, title, type, parent_id, sort, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [name, path, component, permission, icon, title, type, parentId, sort, status]
    );

    const insertResult = result as any;

    res.json({
      code: 200,
      message: '创建成功',
      data: { id: insertResult.insertId }
    });
  } catch (error) {
    console.error('创建菜单错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 更新菜单
router.put('/menu', authenticateToken, async (req, res) => {
  try {
    const { id, name, path, component, permission, icon, title, type, parentId, sort, status } = req.body;

    // 参数验证
    if (!name || !title) {
      return res.status(400).json({
        code: 400,
        message: '菜单名称和标题不能为空',
        data: null
      });
    }

    // 验证菜单类型
    if (type && !['directory', 'menu', 'button'].includes(type)) {
      return res.status(400).json({
        code: 400,
        message: '菜单类型无效',
        data: null
      });
    }

    const connection = getConnection();

    // 检查菜单是否存在
    const [existingRows] = await connection.execute('SELECT id FROM menus WHERE id = ? AND status != 0', [id]);

    if ((existingRows as any[]).length === 0) {
      return res.status(404).json({
        code: 404,
        message: '菜单不存在',
        data: null
      });
    }

    // 检查菜单名称是否重复
    const [duplicateRows] = await connection.execute('SELECT id FROM menus WHERE name = ? AND id != ? AND status != 0', [name, id]);

    if ((duplicateRows as any[]).length > 0) {
      return res.status(400).json({
        code: 400,
        message: '菜单名称已存在',
        data: null
      });
    }

    // 更新菜单
    await connection.execute(
      `UPDATE menus 
       SET name = ?, path = ?, component = ?, permission = ?, icon = ?, title = ?, type = ?, 
           parent_id = ?, sort = ?, status = ?, updated_at = NOW()
       WHERE id = ?`,
      [name, path, component, permission, icon, title, type, parentId, sort, status, id]
    );

    res.json({
      code: 200,
      message: '更新成功',
      data: null
    });
  } catch (error) {
    console.error('更新菜单错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 删除菜单
router.delete('/menu', authenticateToken, async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({
        code: 400,
        message: '菜单ID不能为空',
        data: null
      });
    }

    const connection = getConnection();

    const [existingRows] = await connection.execute('SELECT id, title FROM menus WHERE id = ? AND status != 0', [id]);

    if ((existingRows as any[]).length === 0) {
      return res.status(404).json({
        code: 404,
        message: '菜单不存在',
        data: null
      });
    }

    const [childRows] = await connection.execute('SELECT id FROM menus WHERE parent_id = ? AND status != 0', [id]);

    if ((childRows as any[]).length > 0) {
      return res.status(400).json({
        code: 400,
        message: '该菜单下还有子菜单，请先删除子菜单',
        data: null
      });
    }

    await connection.execute('UPDATE menus SET status = 0, updated_at = NOW() WHERE id = ?', [id]);

    res.json({
      code: 200,
      message: '删除成功',
      data: null
    });
  } catch (error) {
    console.error('删除菜单错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 获取字典树形列表
router.get('/dict/tree', authenticateToken, async (req, res) => {
  try {
    const { dictName, type, status } = req.query;
    const connection = getConnection();

    let whereClause = 'WHERE 1=1';
    const queryParams: any[] = [];

    if (dictName) {
      whereClause += ' AND dict_name LIKE ?';
      queryParams.push(`%${dictName}%`);
    }

    if (type) {
      whereClause += ' AND type = ?';
      queryParams.push(type);
    }

    if (status !== undefined) {
      whereClause += ' AND status = ?';
      queryParams.push(Number(status));
    }

    const sql = `
      SELECT id, dict_type as dictType, dict_name as dictName, dict_value as dictValue,
             parent_id as parentId, type, level, path, sort, status, remark, 
             created_at as createTime, updated_at as updateTime
      FROM dictionaries 
      ${whereClause}
      ORDER BY level ASC, sort ASC, created_at DESC
    `;

    const [rows] = await connection.execute(sql, queryParams);

    // 构建树形结构
    const buildTree = (items: any[], parentId = 0): any[] => {
      return items
        .filter((item) => item.parentId === parentId)
        .map((item) => ({
          ...item,
          children: buildTree(items, item.id)
        }))
        .sort((a, b) => a.sort - b.sort);
    };

    const treeData = buildTree(rows as any[]);

    res.json({
      code: 200,
      message: '获取成功',
      data: treeData
    });
  } catch (error) {
    console.error('获取字典树形列表错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 获取字典分类列表
router.get('/dict/categories', authenticateToken, async (req, res) => {
  try {
    const connection = getConnection();

    const sql = `
      SELECT id, dict_type as dictType, dict_name as dictName, parent_id as parentId,
             level, path, sort
      FROM dictionaries 
      WHERE type = 'category' AND status = 1
      ORDER BY level ASC, sort ASC
    `;

    const [rows] = await connection.execute(sql);

    // 构建树形结构
    const buildTree = (items: any[], parentId = 0): any[] => {
      return items
        .filter((item) => item.parentId === parentId)
        .map((item) => ({
          ...item,
          children: buildTree(items, item.id)
        }))
        .sort((a, b) => a.sort - b.sort);
    };

    const treeData = buildTree(rows as any[]);

    res.json({
      code: 200,
      message: '获取成功',
      data: treeData
    });
  } catch (error) {
    console.error('获取字典分类列表错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 获取字典列表
router.get('/dict/list', authenticateToken, async (req, res) => {
  try {
    const { page = 1, size = 10, dictType, dictName, type, status } = req.query;
    const connection = getConnection();

    let whereClause = 'WHERE 1=1';
    const queryParams: any[] = [];

    if (dictType) {
      whereClause += ' AND dict_type LIKE ?';
      queryParams.push(`%${dictType}%`);
    }

    if (dictName) {
      whereClause += ' AND dict_name LIKE ?';
      queryParams.push(`%${dictName}%`);
    }

    if (type) {
      whereClause += ' AND type = ?';
      queryParams.push(type);
    }

    if (status !== undefined) {
      whereClause += ' AND status = ?';
      queryParams.push(Number(status));
    }

    // 获取总数
    const countSql = `SELECT COUNT(*) as total FROM dictionaries ${whereClause}`;
    const [countRows] = await connection.execute(countSql, queryParams);
    const total = (countRows as any[])[0].total;

    // 分页查询
    const offset = (Number(page) - 1) * Number(size);
    const listSql = `
      SELECT id, dict_type as dictType, dict_name as dictName, dict_value as dictValue,
             parent_id as parentId, type, level, path, sort, status, remark, 
             created_at as createTime, updated_at as updateTime
      FROM dictionaries 
      ${whereClause}
      ORDER BY level ASC, sort ASC, created_at DESC
      LIMIT ${Number(size)} OFFSET ${offset}
    `;

    const [rows] = await connection.execute(listSql, queryParams);

    res.json({
      code: 200,
      message: '获取成功',
      total,
      page: Number(page),
      pageSize: Number(size),
      data: rows
    });
  } catch (error) {
    console.error('获取字典列表错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 创建字典
router.post('/dict', authenticateToken, async (req, res) => {
  try {
    const { dictType, dictName, dictValue, parentId = 0, type = 'item', sort = 0, status = 1, remark } = req.body;

    if (!dictType || !dictName) {
      return res.status(400).json({
        code: 400,
        message: '字典类型和字典名称不能为空',
        data: null
      });
    }

    // 验证字典项必须有字典值
    if (type === 'item' && !dictValue) {
      return res.status(400).json({
        code: 400,
        message: '字典项必须填写字典值',
        data: null
      });
    }

    const connection = getConnection();

    // 计算层级和路径
    let level = 1;
    let path = '';

    if (parentId > 0) {
      // 获取父级信息
      const [parentRows] = await connection.execute('SELECT level, path FROM dictionaries WHERE id = ?', [parentId]);

      if ((parentRows as any[]).length > 0) {
        const parent = (parentRows as any[])[0];
        level = parent.level + 1;
        path = parent.path ? `${parent.path},${parentId}` : String(parentId);
      }
    }

    const [result] = await connection.execute(
      `INSERT INTO dictionaries (
        dict_type, dict_name, dict_value, parent_id, type, level, path, 
        sort, status, remark, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [dictType, dictName, dictValue, parentId, type, level, path, sort, status, remark]
    );

    const insertId = (result as any).insertId;

    // 如果path为空，设置为自身ID
    if (!path) {
      await connection.execute('UPDATE dictionaries SET path = ? WHERE id = ?', [String(insertId), insertId]);
    }

    res.json({
      code: 200,
      message: '创建成功',
      data: { id: insertId }
    });
  } catch (error) {
    console.error('创建字典错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 更新字典
router.put('/dict', authenticateToken, async (req, res) => {
  try {
    const { id, dictType, dictName, dictValue, parentId, type, sort, status, remark } = req.body;

    if (!id || !dictType || !dictName) {
      return res.status(400).json({
        code: 400,
        message: 'ID、字典类型和字典名称不能为空',
        data: null
      });
    }

    // 验证字典项必须有字典值
    if (type === 'item' && !dictValue) {
      return res.status(400).json({
        code: 400,
        message: '字典项必须填写字典值',
        data: null
      });
    }

    const connection = getConnection();

    // 获取当前记录信息
    const [currentRows] = await connection.execute('SELECT parent_id, level, path FROM dictionaries WHERE id = ?', [id]);

    if ((currentRows as any[]).length === 0) {
      return res.status(404).json({
        code: 404,
        message: '字典记录不存在',
        data: null
      });
    }

    const currentRecord = (currentRows as any[])[0];
    let level = currentRecord.level;
    let path = currentRecord.path;

    // 如果父级发生变化，重新计算层级和路径
    if (parentId !== currentRecord.parent_id) {
      if (parentId === 0) {
        level = 1;
        path = String(id);
      } else {
        // 获取新父级信息
        const [parentRows] = await connection.execute('SELECT level, path FROM dictionaries WHERE id = ?', [parentId]);

        if ((parentRows as any[]).length > 0) {
          const parent = (parentRows as any[])[0];
          level = parent.level + 1;
          path = parent.path ? `${parent.path},${id}` : `${parentId},${id}`;
        }
      }
    }

    await connection.execute(
      `UPDATE dictionaries 
       SET dict_type = ?, dict_name = ?, dict_value = ?, parent_id = ?, type = ?, 
           level = ?, path = ?, sort = ?, status = ?, remark = ?, updated_at = NOW()
       WHERE id = ?`,
      [dictType, dictName, dictValue, parentId, type, level, path, sort, status, remark, id]
    );

    res.json({
      code: 200,
      message: '更新成功',
      data: null
    });
  } catch (error) {
    console.error('更新字典错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});

// 删除字典
router.delete('/dict', authenticateToken, async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({
        code: 400,
        message: '字典ID不能为空',
        data: null
      });
    }

    const connection = getConnection();

    // 检查是否有子级字典
    const [childRows] = await connection.execute('SELECT COUNT(*) as count FROM dictionaries WHERE parent_id = ?', [id]);

    const childCount = (childRows as any[])[0].count;
    if (childCount > 0) {
      return res.status(400).json({
        code: 400,
        message: '存在子级字典，无法删除',
        data: null
      });
    }

    await connection.execute('DELETE FROM dictionaries WHERE id = ?', [id]);

    res.json({
      code: 200,
      message: '删除成功',
      data: null
    });
  } catch (error) {
    console.error('删除字典错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误',
      data: null
    });
  }
});
export default router;
