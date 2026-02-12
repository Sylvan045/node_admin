import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

let connection: mysql.Connection;

export async function connectDatabase() {
  try {
    const mysqlAddress = process.env.MYSQL_ADDRESS || '';
    let hostFromAddr = '';
    let portFromAddr = '';
    if (mysqlAddress) {
      const parts = mysqlAddress.split(':');
      hostFromAddr = parts[0] || '';
      portFromAddr = parts[1] || '';
    }
    const host = process.env.DB_HOST || hostFromAddr || 'localhost';
    const port = parseInt(process.env.DB_PORT || portFromAddr || '3306');
    const user = process.env.DB_USER || process.env.MYSQL_USERNAME || 'root';
    const password = process.env.DB_PASSWORD || process.env.MYSQL_PASSWORD || '';
    const database = process.env.DB_NAME || process.env.MYSQL_DB || 'node_demo';
    connection = await mysql.createConnection({
      host,
      port,
      user,
      password,
      database,
      charset: 'utf8mb4',
      timezone: '+08:00'
    });

    console.log('MySQL数据库连接成功');
    return connection;
  } catch (error) {
    console.error('数据库连接失败:', error);
    throw error;
  }
}

export function getConnection() {
  if (!connection) {
    throw new Error('数据库未连接');
  }
  return connection;
}

export async function closeConnection() {
  if (connection) {
    await connection.end();
    console.log('数据库连接已关闭');
  }
}
