# Sealos 部署详细步骤

## 准备工作

1. 注册 Sealos 账号：https://cloud.sealos.io
2. 准备好项目代码
3. 安装 Docker（用于构建镜像）

## 部署步骤

### 第一步：构建并推送镜像

#### 1. 构建后端镜像

\`\`\`bash
# 进入后端目录
cd backend

# 构建镜像（替换 your-username 为你的用户名）
docker build -t your-username/member-backend:latest .

# 推送到 Docker Hub（需要先登录 docker login）
docker push your-username/member-backend:latest
\`\`\`

#### 2. 构建前端镜像

\`\`\`bash
# 返回项目根目录
cd ..

# 进入前端目录
cd frontend

# 构建镜像
docker build -t your-username/member-frontend:latest .

# 推送镜像
docker push your-username/member-frontend:latest
\`\`\`

### 第二步：在 Sealos 部署 MongoDB

1. 登录 Sealos 控制台
2. 点击"应用管理"
3. 点击"创建应用"
4. 填写以下信息：
   - **应用名称**：mongodb
   - **镜像名称**：mongo:7
   - **CPU**：0.5 核
   - **内存**：512 Mi
   - **容器端口**：27017
   - **存储卷**：
     - 挂载路径：/data/db
     - 容量：5 Gi
5. 点击"部署应用"
6. 记下 MongoDB 的内网访问地址（通常是 \`mongodb.ns-xxx.svc.cluster.local:27017\`）

### 第三步：在 Sealos 部署后端

1. 点击"创建应用"
2. 填写以下信息：
   - **应用名称**：member-backend
   - **镜像名称**：your-username/member-backend:latest
   - **CPU**：1 核
   - **内存**：1024 Mi
   - **容器端口**：5000
   - **环境变量**：
     - \`PORT\`: 5000
     - \`MONGODB_URI\`: mongodb://mongodb:27017/member_system
     - \`JWT_SECRET\`: 你的密钥（随机生成一个复杂字符串）
     - \`NODE_ENV\`: production
   - **存储卷**：
     - 挂载路径：/app/uploads
     - 容量：10 Gi
3. 点击"部署应用"
4. 记下后端的内网访问地址

### 第四步：修改前端配置并部署

#### 1. 修改前端 nginx 配置

编辑 \`frontend/nginx.conf\`，将 \`backend:5000\` 替换为后端的实际地址：

\`\`\`nginx
location /api {
    proxy_pass http://member-backend:5000;  # 改为实际的后端服务名
    ...
}

location /uploads {
    proxy_pass http://member-backend:5000;  # 改为实际的后端服务名
}
\`\`\`

#### 2. 重新构建前端镜像

\`\`\`bash
cd frontend
docker build -t your-username/member-frontend:latest .
docker push your-username/member-frontend:latest
\`\`\`

#### 3. 在 Sealos 部署前端

1. 点击"创建应用"
2. 填写以下信息：
   - **应用名称**：member-frontend
   - **镜像名称**：your-username/member-frontend:latest
   - **CPU**：0.5 核
   - **内存**：512 Mi
   - **容器端口**：80
   - **开启外网访问**：是
3. 点击"部署应用"
4. 等待部署完成，获取外网访问地址

### 第五步：创建管理员账号

#### 方法一：通过数据库工具

1. 在 Sealos 中进入 MongoDB 的终端
2. 执行以下命令：

\`\`\`bash
mongosh

use member_system

# 先注册一个普通账号，然后修改为管理员
db.users.updateOne(
  { phone: "13800138000" },  # 你注册的手机号
  { $set: { role: "admin" } }
)
\`\`\`

#### 方法二：先注册后修改

1. 访问网站注册一个账号
2. 进入 MongoDB 数据库
3. 将该用户的 role 字段改为 "admin"

### 第六步：测试系统

1. 访问前端外网地址
2. 注册一个测试账号
3. 使用管理员账号登录
4. 测试用户审核功能
5. 测试内容上传功能

## 简化部署方案（推荐）

如果觉得上面步骤复杂，可以使用 Sealos 的数据库服务：

### 1. 使用 Sealos 数据库服务

1. 在 Sealos 中点击"数据库"
2. 创建一个 MongoDB 数据库
3. 获取连接字符串
4. 在后端环境变量中使用这个连接字符串

### 2. 使用 Sealos 对象存储

对于文件上传，可以使用 Sealos 的对象存储服务：

1. 在 Sealos 中创建对象存储
2. 修改后端代码，使用对象存储 SDK
3. 这样文件不会丢失，且性能更好

## 常见问题

### 1. 镜像拉取失败
- 确保镜像已成功推送到 Docker Hub
- 检查镜像名称是否正确
- 可以使用阿里云等国内镜像仓库

### 2. 服务无法访问
- 检查端口配置是否正确
- 确认服务已成功启动
- 查看应用日志排查错误

### 3. 数据库连接失败
- 确认 MongoDB 服务正常运行
- 检查 MONGODB_URI 环境变量是否正确
- 确保服务在同一个命名空间

### 4. 文件上传后丢失
- 确保配置了持久化存储卷
- 检查存储卷挂载路径是否正确
- 建议使用对象存储服务

## 成本估算

基础配置（适合测试和小规模使用）：
- MongoDB：0.5核 + 512Mi + 5Gi 存储
- 后端：1核 + 1Gi + 10Gi 存储
- 前端：0.5核 + 512Mi

预计每月费用：约 50-100 元（具体以 Sealos 实际价格为准）

## 优化建议

1. **使用 CDN**：将静态资源放到 CDN，提升访问速度
2. **使用对象存储**：文件上传使用对象存储，更稳定
3. **启用自动扩缩容**：根据流量自动调整资源
4. **配置监控告警**：及时发现和处理问题
5. **定期备份数据**：避免数据丢失

## 技术支持

如有问题，可以：
1. 查看 Sealos 官方文档
2. 加入 Sealos 社区群
3. 查看项目 README.md
