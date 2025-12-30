# 会员管理系统

一个完整的会员管理系统，支持用户注册、资料审核、会员等级管理和内容访问控制。

## 功能特性

### 用户端
- 📱 手机号注册登录
- 👤 个人资料完善（姓名、邮箱、身份证、地址、头像）
- 🎯 会员等级系统（基础/银牌/金牌/铂金）
- 📚 内容浏览（视频、文档、图片）
- 🔒 基于会员等级的权限控制

### 管理端
- ✅ 用户审核（通过/拒绝）
- 🏆 会员等级分配
- 📤 内容上传管理
- 📊 用户管理

## 技术栈

### 后端
- Node.js + Express
- MongoDB + Mongoose
- JWT 认证
- Multer 文件上传

### 前端
- React 18
- Ant Design 5
- React Router
- Axios

## 本地开发

### 1. 安装依赖

\`\`\`bash
# 安装所有依赖
npm run install-all
\`\`\`

### 2. 配置环境变量

复制 \`backend/.env.example\` 为 \`backend/.env\` 并修改配置：

\`\`\`env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/member_system
JWT_SECRET=your_jwt_secret_key_change_this
NODE_ENV=development
\`\`\`

### 3. 启动 MongoDB

\`\`\`bash
# 使用 Docker
docker run -d -p 27017:27017 --name mongodb mongo:7
\`\`\`

### 4. 启动开发服务器

\`\`\`bash
# 同时启动前后端
npm run dev

# 或分别启动
npm run server  # 后端 http://localhost:5000
npm run client  # 前端 http://localhost:3000
\`\`\`

### 5. 创建管理员账号

首次使用需要手动创建管理员账号：

\`\`\`bash
# 进入 backend 目录
cd backend

# 使用 MongoDB Shell 或工具创建管理员
# 或者先注册一个普通账号，然后在数据库中修改 role 为 'admin'
\`\`\`

## Docker 部署

### 使用 Docker Compose

\`\`\`bash
# 构建并启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
\`\`\`

访问：http://localhost

## Sealos 部署

### 方法一：使用 Sealos 应用商店（推荐）

1. 登录 Sealos 控制台
2. 进入"应用管理"
3. 点击"创建应用"

#### 部署 MongoDB
- 镜像：\`mongo:7\`
- 端口：27017
- 存储卷：挂载 \`/data/db\`，大小 5Gi

#### 部署后端
1. 构建镜像：
\`\`\`bash
cd backend
docker build -t your-registry/member-backend:latest .
docker push your-registry/member-backend:latest
\`\`\`

2. 在 Sealos 创建应用：
- 镜像：\`your-registry/member-backend:latest\`
- 端口：5000
- 环境变量：
  - \`MONGODB_URI\`: \`mongodb://mongodb:27017/member_system\`
  - \`JWT_SECRET\`: 你的密钥
  - \`NODE_ENV\`: \`production\`
- 存储卷：挂载 \`/app/uploads\`，大小 10Gi

#### 部署前端
1. 修改 \`frontend/vite.config.js\` 中的 API 地址为后端服务地址

2. 构建镜像：
\`\`\`bash
cd frontend
docker build -t your-registry/member-frontend:latest .
docker push your-registry/member-frontend:latest
\`\`\`

3. 在 Sealos 创建应用：
- 镜像：\`your-registry/member-frontend:latest\`
- 端口：80
- 开启外网访问

### 方法二：使用 YAML 配置

\`\`\`bash
# 修改 sealos-deploy.yaml 中的镜像地址
# 然后应用配置
kubectl apply -f sealos-deploy.yaml
\`\`\`

## 使用流程

### 用户使用流程
1. 访问网站，点击注册
2. 使用手机号注册账号
3. 登录后完善个人资料（姓名、邮箱、身份证、地址、头像）
4. 等待管理员审核
5. 审核通过后，根据分配的会员等级访问对应内容

### 管理员使用流程
1. 使用管理员账号登录
2. 进入"管理后台"
3. 在"待审核"标签查看待审核用户
4. 点击"审核"按钮，选择通过/拒绝，并分配会员等级
5. 进入"内容管理"上传教程、视频等资源
6. 设置内容的访问等级

## 会员等级权限

- **待审核 (pending)**：无法访问任何内容
- **基础会员 (basic)**：可访问基础内容
- **银牌会员 (silver)**：可访问基础 + 银牌内容
- **金牌会员 (gold)**：可访问基础 + 银牌 + 金牌内容
- **铂金会员 (platinum)**：可访问所有内容

## 注意事项

1. **安全性**：
   - 生产环境务必修改 JWT_SECRET
   - 建议启用 HTTPS
   - 定期备份数据库

2. **文件上传**：
   - 默认最大文件大小 100MB
   - 支持格式：图片、视频、文档
   - 文件存储在 \`backend/uploads\` 目录

3. **数据库**：
   - 建议定期备份 MongoDB 数据
   - 生产环境建议使用 MongoDB 副本集

4. **性能优化**：
   - 大文件建议使用 CDN
   - 视频建议使用专业视频平台
   - 可以添加 Redis 缓存

## 常见问题

### 1. 无法连接数据库
检查 MongoDB 是否正常运行，环境变量配置是否正确

### 2. 文件上传失败
检查 uploads 目录权限，确保应用有写入权限

### 3. 前端无法访问后端 API
检查代理配置，确保前端能正确访问后端服务

## 许可证

MIT
