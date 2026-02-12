import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  console.error('错误详情:', err);
  
  res.status(err.status || 500).json({
    code: err.status || 500,
    message: err.message || '服务器内部错误',
    data: null
  });
}

export function notFound(req: Request, res: Response, next: NextFunction) {
  res.status(404).json({
    code: 404,
    message: `路径 ${req.originalUrl} 未找到`,
    data: null
  });
}