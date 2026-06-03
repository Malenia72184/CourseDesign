/* =====================================================================
   00_bootstrap.sql
   创建应用登录账号 + 数据库（需以管理员/Windows 身份执行一次）
   适用：SQL Server 2019/2022，混合验证模式
   ===================================================================== */
USE master;
GO

/* ---- 应用专用登录（SQL 身份验证）---- */
IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = N'coursereview')
BEGIN
    CREATE LOGIN coursereview WITH PASSWORD = N'Course@2026',
        CHECK_POLICY = OFF;   -- 课程设计环境，关闭密码策略便于演示
END
GO

/* ---- 数据库 ---- */
IF DB_ID(N'CourseReviewDB') IS NULL
BEGIN
    CREATE DATABASE CourseReviewDB;
END
GO

/* ---- 将登录映射为数据库用户并授权 ---- */
USE CourseReviewDB;
GO
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = N'coursereview')
BEGIN
    CREATE USER coursereview FOR LOGIN coursereview;
    ALTER ROLE db_owner ADD MEMBER coursereview;  -- 演示环境授予 db_owner
END
GO

PRINT '== bootstrap 完成：登录 coursereview / 数据库 CourseReviewDB 已就绪 ==';
GO
