import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import { connectDatabase } from './config/database';
import router from './routes/user';
import systemRoutes from './routes/system';
import roleRoutes from './routes/role';
import organizationRoutes from './routes/organization';
import staffRoutes from './routes/staff';
import proTableRouter from './routes/proTable';
import queueRoutes from './routes/queue';

import { errorHandler, notFound } from './middleware/errorHandler';
// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 安全中间件
app.use(helmet());

// 压缩中间件
app.use(compression());

// 日志中间件
app.use(morgan('combined'));

// 跨域配置
const corsOptions: cors.CorsOptions = {
  origin: ['http://localhost:5174', 'http://localhost:5175', 'http://localhost:3000', 'http://192.168.200.31:5175'],
  credentials: true
};
app.use(cors(corsOptions) as any);

// 限流中间件
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 15分钟
  max: 5000,
  message: '请求过于频繁，请稍后再试'
});
app.use('/api', limiter);

// 解析JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API路由
app.use('/user', router);
app.use('/system', systemRoutes);
app.use('/system', roleRoutes);
app.use('/system/organization', organizationRoutes);
app.use('/system/staff', staffRoutes); // 修正：stall -> staff
app.use('/api/pro-table', proTableRouter);
app.use('/api/queue', queueRoutes);

// 404处理
app.use(notFound);

// 错误处理
app.use(errorHandler);

// 启动服务器
async function startServer() {
  try {
    // 连接数据库
    await connectDatabase();
    console.log('数据库连接成功');

    app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('启动服务器失败:', error);
    process.exit(1);
  }
}

startServer();

export default app;
