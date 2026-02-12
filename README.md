# Admin System Backend

## 快速开始

### 1. 安装依赖
```bash
cd backend
npm install
```

### 2. 配置环境变量
复制 `.env.example` 到 `.env` 并修改配置：
```bash
cp .env.example .env
```

### 3. 初始化数据库
```bash
npm run init-db
```

### 4. 启动开发服务器
```bash
npm run dev
```

### 5. 构建生产版本
```bash
npm run build
npm start
```

## 默认账号
- 管理员: admin / 123456
- 普通用户: user / 123456

## API文档

### 用户相关
- POST `/api/user/login` - 用户登录
- GET `/api/user/info` - 获取用户信息
- GET `/api/user/list` - 获取用户列表

### 系统相关
- GET `/api/system/menu/list` - 获取菜单列表
- GET `/api/system/dict` - 获取字典数据