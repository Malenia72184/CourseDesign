/* =====================================================================
   01_schema.sql  —  基本表、约束、索引
   在线课程评价与推荐系统（SQL Server）
   设计满足第三范式：课程不冗余存教师名/机构名，统一通过外键关联。
   ===================================================================== */
USE CourseReviewDB;
GO

/* ---- 为可重复执行，先按依赖反序删除 ---- */
IF OBJECT_ID('dbo.Notes', 'U')          IS NOT NULL DROP TABLE dbo.Notes;
IF OBJECT_ID('dbo.Favorites', 'U')      IS NOT NULL DROP TABLE dbo.Favorites;
IF OBJECT_ID('dbo.Reviews', 'U')        IS NOT NULL DROP TABLE dbo.Reviews;
IF OBJECT_ID('dbo.CourseTeachers', 'U') IS NOT NULL DROP TABLE dbo.CourseTeachers;
IF OBJECT_ID('dbo.Courses', 'U')        IS NOT NULL DROP TABLE dbo.Courses;
IF OBJECT_ID('dbo.Teachers', 'U')       IS NOT NULL DROP TABLE dbo.Teachers;
IF OBJECT_ID('dbo.Institutions', 'U')   IS NOT NULL DROP TABLE dbo.Institutions;
IF OBJECT_ID('dbo.Users', 'U')          IS NOT NULL DROP TABLE dbo.Users;
GO

/* =========================== 学校/机构 =========================== */
CREATE TABLE dbo.Institutions (
    InstID       INT IDENTITY(1,1) NOT NULL,
    Name         NVARCHAR(150)     NOT NULL,
    Country      NVARCHAR(60)      NULL,
    Website      NVARCHAR(255)     NULL,
    Description  NVARCHAR(MAX)     NULL,
    CONSTRAINT PK_Institutions PRIMARY KEY (InstID),
    CONSTRAINT UQ_Institutions_Name UNIQUE (Name)
);
GO

/* =========================== 教师 =========================== */
CREATE TABLE dbo.Teachers (
    TeacherID     INT IDENTITY(1,1) NOT NULL,
    Name          NVARCHAR(80)      NOT NULL,
    Gender        NVARCHAR(6)       NULL,
    InstID        INT               NULL,   -- 教师与机构：多对一（可选）
    ResearchArea  NVARCHAR(200)     NULL,
    Bio           NVARCHAR(MAX)     NULL,
    AvatarUrl     NVARCHAR(255)     NULL,
    CONSTRAINT PK_Teachers PRIMARY KEY (TeacherID),
    CONSTRAINT CK_Teachers_Gender CHECK (Gender IN (N'男', N'女', N'其他')),
    CONSTRAINT FK_Teachers_Institutions FOREIGN KEY (InstID)
        REFERENCES dbo.Institutions(InstID) ON DELETE SET NULL
);
GO
CREATE INDEX IX_Teachers_Name ON dbo.Teachers(Name);
CREATE INDEX IX_Teachers_InstID ON dbo.Teachers(InstID);
GO

/* =========================== 注册用户 =========================== */
CREATE TABLE dbo.Users (
    UserID        INT IDENTITY(1,1) NOT NULL,
    Username      NVARCHAR(50)      NOT NULL,
    Password      NVARCHAR(255)     NOT NULL,   -- 存 BCrypt 哈希
    Email         NVARCHAR(120)     NULL,
    Occupation    NVARCHAR(50)      NULL,
    RegisterDate  DATETIME2(0)      NOT NULL CONSTRAINT DF_Users_RegisterDate DEFAULT SYSDATETIME(),
    AvatarUrl     NVARCHAR(255)     NULL,
    Role          NVARCHAR(20)      NOT NULL CONSTRAINT DF_Users_Role DEFAULT N'USER',
    CONSTRAINT PK_Users PRIMARY KEY (UserID),
    CONSTRAINT UQ_Users_Username UNIQUE (Username),
    CONSTRAINT CK_Users_Role CHECK (Role IN (N'USER', N'ADMIN'))
);
GO
CREATE INDEX IX_Users_Email ON dbo.Users(Email);
GO

/* =========================== 课程 =========================== */
CREATE TABLE dbo.Courses (
    CourseID         INT IDENTITY(1,1) NOT NULL,
    Title            NVARCHAR(200)     NOT NULL,
    Description      NVARCHAR(MAX)     NULL,
    InstID           INT               NULL,    -- 所属机构（外键，规范化）
    Category         NVARCHAR(40)      NOT NULL,
    Difficulty       NVARCHAR(10)      NOT NULL,
    DurationHours    DECIMAL(6,1)      NULL,
    CoverUrl         NVARCHAR(255)     NULL,
    Platform         NVARCHAR(40)      NULL,
    Rating           DECIMAL(3,2)      NOT NULL CONSTRAINT DF_Courses_Rating DEFAULT 0,    -- 触发器自动维护
    ReviewCount      INT               NOT NULL CONSTRAINT DF_Courses_ReviewCount DEFAULT 0,
    EnrollmentCount  INT               NOT NULL CONSTRAINT DF_Courses_Enroll DEFAULT 0,    -- 收藏触发器维护
    CreatedAt        DATETIME2(0)      NOT NULL CONSTRAINT DF_Courses_CreatedAt DEFAULT SYSDATETIME(),
    CONSTRAINT PK_Courses PRIMARY KEY (CourseID),
    CONSTRAINT FK_Courses_Institutions FOREIGN KEY (InstID)
        REFERENCES dbo.Institutions(InstID) ON DELETE SET NULL,
    CONSTRAINT CK_Courses_Difficulty CHECK (Difficulty IN (N'初级', N'中级', N'高级')),
    CONSTRAINT CK_Courses_Rating CHECK (Rating >= 0 AND Rating <= 5),
    CONSTRAINT CK_Courses_Duration CHECK (DurationHours IS NULL OR DurationHours >= 0)
);
GO
CREATE INDEX IX_Courses_Title ON dbo.Courses(Title);
CREATE INDEX IX_Courses_Category ON dbo.Courses(Category);
CREATE INDEX IX_Courses_Rating ON dbo.Courses(Rating);
CREATE INDEX IX_Courses_InstID ON dbo.Courses(InstID);
GO

/* =================== 课程-教师（多对多） =================== */
CREATE TABLE dbo.CourseTeachers (
    CourseID   INT NOT NULL,
    TeacherID  INT NOT NULL,
    CONSTRAINT PK_CourseTeachers PRIMARY KEY (CourseID, TeacherID),
    CONSTRAINT FK_CT_Courses  FOREIGN KEY (CourseID)
        REFERENCES dbo.Courses(CourseID)  ON DELETE CASCADE,
    CONSTRAINT FK_CT_Teachers FOREIGN KEY (TeacherID)
        REFERENCES dbo.Teachers(TeacherID) ON DELETE CASCADE
);
GO
CREATE INDEX IX_CT_TeacherID ON dbo.CourseTeachers(TeacherID);
GO

/* =================== 评分与评论 =================== */
CREATE TABLE dbo.Reviews (
    ReviewID    INT IDENTITY(1,1) NOT NULL,
    UserID      INT               NOT NULL,
    CourseID    INT               NOT NULL,
    Score       TINYINT           NOT NULL,
    Comment     NVARCHAR(1000)    NULL,
    ReviewDate  DATETIME2(0)      NOT NULL CONSTRAINT DF_Reviews_Date DEFAULT SYSDATETIME(),
    CONSTRAINT PK_Reviews PRIMARY KEY (ReviewID),
    CONSTRAINT FK_Reviews_Users   FOREIGN KEY (UserID)
        REFERENCES dbo.Users(UserID)   ON DELETE CASCADE,
    CONSTRAINT FK_Reviews_Courses FOREIGN KEY (CourseID)
        REFERENCES dbo.Courses(CourseID) ON DELETE CASCADE,
    CONSTRAINT CK_Reviews_Score CHECK (Score BETWEEN 1 AND 5),
    -- 同一用户对同一课程只能有一条评分/评论
    CONSTRAINT UQ_Reviews_User_Course UNIQUE (UserID, CourseID)
);
GO
CREATE INDEX IX_Reviews_CourseID ON dbo.Reviews(CourseID);
CREATE INDEX IX_Reviews_Score ON dbo.Reviews(Score);
GO

/* =================== 收藏（含学习进度，附加功能） =================== */
CREATE TABLE dbo.Favorites (
    UserID        INT          NOT NULL,
    CourseID      INT          NOT NULL,
    FavoriteTime  DATETIME2(0) NOT NULL CONSTRAINT DF_Favorites_Time DEFAULT SYSDATETIME(),
    Progress      DECIMAL(5,2) NOT NULL CONSTRAINT DF_Favorites_Progress DEFAULT 0,  -- 学习进度 0-100
    Completed     BIT          NOT NULL CONSTRAINT DF_Favorites_Completed DEFAULT 0,
    CONSTRAINT PK_Favorites PRIMARY KEY (UserID, CourseID),
    CONSTRAINT FK_Fav_Users   FOREIGN KEY (UserID)
        REFERENCES dbo.Users(UserID)   ON DELETE CASCADE,
    CONSTRAINT FK_Fav_Courses FOREIGN KEY (CourseID)
        REFERENCES dbo.Courses(CourseID) ON DELETE CASCADE,
    CONSTRAINT CK_Favorites_Progress CHECK (Progress >= 0 AND Progress <= 100)
);
GO
CREATE INDEX IX_Favorites_CourseID ON dbo.Favorites(CourseID);
GO

/* =================== 学习笔记 =================== */
CREATE TABLE dbo.Notes (
    NoteID      INT IDENTITY(1,1) NOT NULL,
    UserID      INT               NOT NULL,
    CourseID    INT               NOT NULL,
    Chapter     NVARCHAR(150)     NULL,
    Content     NVARCHAR(MAX)     NOT NULL,
    CreateTime  DATETIME2(0)      NOT NULL CONSTRAINT DF_Notes_CreateTime DEFAULT SYSDATETIME(),
    UpdateTime  DATETIME2(0)      NOT NULL CONSTRAINT DF_Notes_UpdateTime DEFAULT SYSDATETIME(),
    CONSTRAINT PK_Notes PRIMARY KEY (NoteID),
    CONSTRAINT FK_Notes_Users   FOREIGN KEY (UserID)
        REFERENCES dbo.Users(UserID)   ON DELETE CASCADE,
    CONSTRAINT FK_Notes_Courses FOREIGN KEY (CourseID)
        REFERENCES dbo.Courses(CourseID) ON DELETE CASCADE
);
GO
CREATE INDEX IX_Notes_User_Course ON dbo.Notes(UserID, CourseID);
GO

PRINT '== 01_schema 完成：8 张表 + 约束 + 索引已创建 ==';
GO
