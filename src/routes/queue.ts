import express from 'express';
import { code2Session, sendSubscribeMessage } from '../services/wechat';
import { getConnection } from '../config/database';

const router = express.Router();

type TicketStatus = 'waiting' | 'called' | 'done' | 'cancelled';
const TEMPLATE_ID = process.env.SUBSCRIBE_TEMPLATE_ID || '';
const adminOpenids = new Set<string>(
  (process.env.ADMIN_OPENIDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => !!s)
);

// 取号
router.post('/take', async (req, res) => {
  const { code } = req.body || {};
  let openid: string | undefined;
  if (code) {
    const session = await code2Session(code);
    openid = session.openid;
  }
  try {
    const conn = getConnection();
    const [rows] = await conn.execute('SELECT COALESCE(MAX(number)+1,1) AS nextNumber FROM queue_tickets');
    const nextNumber = (rows as any[])[0].nextNumber || 1;
    await conn.execute('INSERT INTO queue_tickets (number, status, openid) VALUES (?, ?, ?)', [nextNumber, 'waiting', openid || null]);
    const [inserted] = await conn.execute('SELECT number, status, openid, created_at AS createdAt FROM queue_tickets WHERE number = ?', [nextNumber]);
    res.json({ code: 200, message: 'ok', data: (inserted as any[])[0] });
  } catch (e) {
    res.status(500).json({ code: 500, message: 'take failed', data: null });
  }
});

// 队列状态
router.get('/status', async (req, res) => {
  try {
    const conn = getConnection();
    const [[nextRow]]: any = await Promise.all([conn.execute('SELECT COALESCE(MAX(number)+1,1) AS nextNumber FROM queue_tickets')]);
    const [calledRows]: any = await conn.execute('SELECT COALESCE(MAX(number),0) AS currentNumber FROM queue_tickets WHERE status = ?', ['called']);
    const [waitRows]: any = await conn.execute('SELECT COUNT(*) AS waiting FROM queue_tickets WHERE status = ?', ['waiting']);
    const nextNumber = nextRow.nextNumber || 1;
    const currentNumber = (calledRows as any[])[0].currentNumber || 0;
    const waiting = (waitRows as any[])[0].waiting || 0;
    res.json({ code: 200, message: 'ok', data: { currentNumber, nextNumber, waiting } });
  } catch (e) {
    res.status(500).json({ code: 500, message: 'status failed', data: null });
  }
});

// 呼叫下一位
router.post('/next', async (req, res) => {
  try {
    const conn = getConnection();
    const [rows]: any = await conn.execute('SELECT id, number, openid FROM queue_tickets WHERE status = ? ORDER BY created_at ASC LIMIT 1', ['waiting']);
    if (!rows || rows.length === 0) {
      const [nextRows]: any = await conn.execute('SELECT COALESCE(MAX(number)+1,1) AS nextNumber FROM queue_tickets');
      const [calledRows]: any = await conn.execute('SELECT COALESCE(MAX(number),0) AS currentNumber FROM queue_tickets WHERE status = ?', ['called']);
      return res.json({ code: 200, message: 'empty', data: { currentNumber: (calledRows as any[])[0].currentNumber || 0, nextNumber: (nextRows as any[])[0].nextNumber || 1 } });
    }
    const ticket = rows[0];
    await conn.execute('UPDATE queue_tickets SET status = ?, updated_at = NOW() WHERE id = ?', ['called', ticket.id]);
    if (ticket.openid && TEMPLATE_ID) {
      try {
        await sendSubscribeMessage(
          ticket.openid,
          TEMPLATE_ID,
          {
            thing1: { value: '您的叫号已到' },
            number2: { value: String(ticket.number) },
            time3: { value: new Date().toLocaleString() }
          },
          'pages/take/index'
        );
      } catch (e) {}
    }
    res.json({ code: 200, message: 'ok', data: { currentNumber: ticket.number } });
  } catch (e) {
    res.status(500).json({ code: 500, message: 'next failed', data: null });
  }
});

// 列表
router.get('/list', async (req, res) => {
  try {
    const conn = getConnection();
    const [rows] = await conn.execute('SELECT number, status, openid, created_at AS createdAt FROM queue_tickets ORDER BY created_at ASC');
    res.json({ code: 200, message: 'ok', data: rows });
  } catch (e) {
    res.status(500).json({ code: 500, message: 'list failed', data: null });
  }
});

// 更新状态
router.post('/update', async (req, res) => {
  const { number, status } = req.body || {};
  const allowed: TicketStatus[] = ['waiting', 'called', 'done', 'cancelled'];
  if (!number || !allowed.includes(status)) {
    return res.status(400).json({ code: 400, message: 'invalid params', data: null });
  }
  try {
    const conn = getConnection();
    const [rows]: any = await conn.execute('SELECT number, openid FROM queue_tickets WHERE number = ?', [number]);
    if (!rows || rows.length === 0) {
      return res.status(404).json({ code: 404, message: 'not found', data: null });
    }
    await conn.execute('UPDATE queue_tickets SET status = ?, updated_at = NOW() WHERE number = ?', [status, number]);
    const ticket = rows[0];
    if (status === 'called' && ticket.openid && TEMPLATE_ID) {
      try {
        await sendSubscribeMessage(
          ticket.openid,
          TEMPLATE_ID,
          {
            thing1: { value: '您的叫号已到' },
            number2: { value: String(ticket.number) },
            time3: { value: new Date().toLocaleString() }
          },
          'pages/take/index'
        );
      } catch (e) {}
    }
    res.json({ code: 200, message: 'ok', data: { number, status } });
  } catch (e) {
    res.status(500).json({ code: 500, message: 'update failed', data: null });
  }
});

// 管理员检查
router.get('/admin/check', async (req, res) => {
  const code = (req.query.code as string) || '';
  if (!code) {
    return res.status(400).json({ code: 400, message: 'missing code', data: null });
  }
  try {
    const session = await code2Session(code);
    const openid = session.openid || '';
    let isAdmin = openid ? adminOpenids.has(openid) : false;
    if (openid) {
      const conn = getConnection();
      const [rows]: any = await conn.execute('SELECT openid FROM queue_admins WHERE openid = ?', [openid]);
      if (rows && rows.length > 0) {
        isAdmin = true;
      }
    }
    res.json({ code: 200, message: 'ok', data: { isAdmin, openid } });
  } catch (e) {
    res.status(500).json({ code: 500, message: 'check failed', data: null });
  }
});

// 管理员配置
router.post('/admin/set', async (req, res) => {
  const { openid, action } = req.body || {};
  if (!openid || !action) {
    return res.status(400).json({ code: 400, message: 'invalid params', data: null });
  }
  if (action === 'add') {
    adminOpenids.add(openid);
    try {
      const conn = getConnection();
      await conn.execute('INSERT IGNORE INTO queue_admins (openid) VALUES (?)', [openid]);
    } catch (e) {}
  } else if (action === 'remove') {
    adminOpenids.delete(openid);
    try {
      const conn = getConnection();
      await conn.execute('DELETE FROM queue_admins WHERE openid = ?', [openid]);
    } catch (e) {}
  } else {
    return res.status(400).json({ code: 400, message: 'invalid action', data: null });
  }
  res.json({ code: 200, message: 'ok', data: { size: adminOpenids.size } });
});

export default router;
