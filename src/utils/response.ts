import type { Connection } from 'mysql2/promise'

/**
 * 统一响应格式
 */
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
  timestamp?: string
}

/**
 * 分页数据接口
 */
export interface PaginateData<T = any> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

/**
 * 成功响应
 */
export function success<T>(data: T, message = '操作成功'): ApiResponse<T> {
  return {
    code: 200,
    message,
    data,
    timestamp: new Date().toISOString()
  }
}

/**
 * 错误响应
 */
export function error(message = '操作失败', code = 500, data: any = null): ApiResponse {
  return {
    code,
    message,
    data,
    timestamp: new Date().toISOString()
  }
}

/**
 * 分页响应 (保留给其他需要分页的模块使用)
 */
export function paginate<T>(
  list: T[], 
  total: number, 
  page: number, 
  pageSize: number, 
  message = '获取成功'
): ApiResponse<PaginateData<T>> {
  return success({
    list,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize)
  }, message)
}

/**
 * 数据库分页查询辅助函数 (保留给其他需要分页的模块使用)
 */
export async function paginateQuery<T>(
  connection: Connection,
  sql: string,
  params: any[],
  page: number,
  pageSize: number
): Promise<{ data: T[], total: number }> {
  // 构建计数查询
  const countSql = `SELECT COUNT(*) as total FROM (${sql}) as count_table`
  
  // 执行计数查询
  const [countResult] = await connection.execute(countSql, params)
  const total = (countResult as any[])[0].total
  
  // 构建分页查询
  const offset = (page - 1) * pageSize
  const paginatedSql = `${sql} LIMIT ${pageSize} OFFSET ${offset}`
  
  // 执行分页查询
  const [rows] = await connection.execute(paginatedSql, params)
  
  return {
    data: rows as T[],
    total
  }
}
