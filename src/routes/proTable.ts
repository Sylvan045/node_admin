import { Router } from 'express';
import { queryProTableList } from '../services/proTable.service';
import { success } from '../utils/response';

const router = Router();

/**
 * GET /api/pro-table
 */
router.get('/', (req, res) => {
  const { pageNum = '1', pageSize = '10', keyword, status, sortField, sortOrder } = req.query;

  const result = queryProTableList({
    pageNum: Number(pageNum),
    pageSize: Number(pageSize),
    keyword: keyword as string,
    status: status ? Number(status) : undefined,
    sortField: sortField as string,
    sortOrder: sortOrder as 'asc' | 'desc'
  });

  res.json(success(result));
});

export default router;
