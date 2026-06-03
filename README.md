# 在线课程评价与推荐系统

数据库课程设计（选题二）。模仿 Coursera / 中国大学 MOOC 的课程评价与推荐平台，
**前后端分离**架构。

> 技术栈：**Spring Boot 3.5 (Java 21) + React 19 (Vite) + SQL Server 2019/2022**

---

## 目录结构

```
CourseDesign/
├── database/        # SQL Server 脚本（建表、视图、存储过程、触发器、种子数据）
│   ├── 00_bootstrap.sql     # 创建登录账号 + 数据库
│   ├── 01_schema.sql        # 8 张表 + 约束 + 索引
│   ├── 02_views.sql         # 3 个视图
│   ├── 03_procedures.sql    # 3 个存储过程
│   ├── 04_triggers.sql      # 2 个触发器
│   └── 05_seed.sql          # 机构/教师/课程 参考数据
├── backend/         # Spring Boot 后端（REST API + JWT + JPA/JdbcTemplate）
├── frontend/        # React 前端（Ant Design + Axios + ECharts）
└── docs/            # 设计文档（需求分析、E-R 图、架构图，Mermaid）
```

---

## 一、初始化数据库

> 前提：本机已安装 SQL Server，且开启**混合验证模式**。

在 `database/` 目录下，用 Windows 身份依次执行脚本（`-f 65001` 指定 UTF-8）：

```powershell
cd database
sqlcmd -S localhost -E -b -f 65001 -i 00_bootstrap.sql
sqlcmd -S localhost -E -b -f 65001 -i 01_schema.sql
sqlcmd -S localhost -E -b -f 65001 -i 02_views.sql
sqlcmd -S localhost -E -b -f 65001 -i 03_procedures.sql
sqlcmd -S localhost -E -b -f 65001 -i 04_triggers.sql
sqlcmd -S localhost -E -b -f 65001 -i 05_seed.sql
```

脚本会创建：
- 登录账号 `coursereview` / 密码 `Course@2026`
- 数据库 `CourseReviewDB`

> 如需修改账号密码，请同步更新 `backend/src/main/resources/application.properties`。

---

## 二、启动后端

```powershell
cd backend
./mvnw spring-boot:run        # Windows: .\mvnw.cmd spring-boot:run
```

- 端口：`http://localhost:8080`
- 首次启动会通过 `DataInitializer` 自动创建演示账号并写入示例评论/收藏/笔记
  （以演示触发器自动更新课程评分与学习人数）。

**演示账号**

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | 管理员 |
| alice | user123 | 普通用户 |
| bob | user123 | 普通用户 |

---

## 三、启动前端

```powershell
cd frontend
npm install      # 首次
npm run dev
```

- 访问：`http://localhost:5173`
- 开发服务器已配置代理：`/api`、`/uploads` 自动转发到后端 `8080`。

---

## 四、核心 API

| 功能 | 方法 | 端点 | 关联数据库对象 |
|------|------|------|---------------|
| 注册 / 登录 | POST | /api/auth/register · /api/auth/login | Users（JWT） |
| 热门课程 | GET | /api/courses/hot | 视图 HighRatedCoursesView |
| 组合查询 | GET | /api/courses | Courses（多条件 + 分页） |
| 课程详情 | GET | /api/courses/{id} | Courses + 教师 |
| 课程评论 | GET | /api/courses/{id}/comments | 存储过程 GetCourseComments |
| 评论增改删 | POST/PUT/DELETE | /api/reviews | 触发器更新评分 |
| 收藏 | POST/DELETE | /api/favorites | 触发器更新人数 |
| 教师课程 | GET | /api/teachers/{id}/courses | 存储过程 GetTeacherCourses |
| 个性化推荐 | GET | /api/recommend | 存储过程 RecommendCoursesByUser |
| 教师统计报表 | GET | /api/reports/teacher-stats | 视图 TeacherCourseStatsView |
| 用户活动汇总 | GET | /api/users/me/summary | 视图 UserActivitySummaryView |
| 管理后台 CRUD | * | /api/admin/** | 课程/教师/机构/用户 |

---

## 五、数据库对象一览

- **视图**：`HighRatedCoursesView`、`TeacherCourseStatsView`、`UserActivitySummaryView`
- **存储过程**：`GetCourseComments`、`GetTeacherCourses`、`RecommendCoursesByUser`
- **触发器**：`trg_Reviews_UpdateRating`（评分增改删 → 重算课程平均分/评论数）、
  `trg_Favorites_UpdateEnroll`（收藏增删 → 维护学习人数）

详细设计见 [`docs/01_需求分析与设计说明.md`](docs/01_需求分析与设计说明.md)（含 E-R 图、架构图）。

---

## 六、功能清单

- 课程多条件组合查询、排序、分页
- 课程详情：封面、教师、ECharts 评分分布、评论分页
- 评分评论（每用户每课一条，可改）、收藏、学习笔记、学习进度
- 热门课程推荐、个性化推荐
- 教师 / 机构查询
- 教师教学统计报表（表格 + 条形图）
- 课程对比（附加功能）
- 管理员后台：课程 / 教师 / 机构 / 用户 增删改查
- JWT 鉴权、BCrypt 加密、全局异常处理、前端输入校验与 401 拦截
```
