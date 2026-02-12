import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

async function initDatabase() {
  let connection: mysql.Connection | null = null;
  
  try {
    // 首先连接到MySQL服务器（不指定数据库）
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      charset: 'utf8mb4',
      multipleStatements: true
    });
    
    console.log('连接到MySQL服务器成功');
    
    // 读取SQL文件
    const sqlFilePath = path.join(__dirname, '../../database/admin_system.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    
    console.log('开始执行SQL脚本...');
    
    // 执行SQL脚本
    await connection.query(sqlContent);
    
    console.log('数据库初始化完成！');
    console.log('默认用户账号:');
    console.log('管理员 - 用户名: admin, 密码: 123456');
    console.log('普通用户 - 用户名: user, 密码: 123456');
    
  } catch (error) {
    console.error('数据库初始化失败:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  initDatabase();
}

export default initDatabase;