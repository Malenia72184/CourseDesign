/* =====================================================================
   05_seed.sql  —  参考数据（机构 / 教师 / 课程 / 课程-教师）
   说明：用户账号、评论、收藏、笔记由后端 DataInitializer 安全写入
        （密码使用 BCrypt 加密）。此处课程的 Rating/EnrollmentCount
        先给出演示值；当后续产生评论/收藏时，触发器会自动重算。
   外键一律按“名称”查找，避免依赖具体自增 ID。
   ===================================================================== */
USE CourseReviewDB;
GO

/* 清空（保持可重复执行；按依赖反序）*/
DELETE FROM dbo.CourseTeachers;
DELETE FROM dbo.Courses;
DELETE FROM dbo.Teachers;
DELETE FROM dbo.Institutions;
GO

/* ---------------- 机构 ---------------- */
INSERT INTO dbo.Institutions (Name, Country, Website, Description) VALUES
(N'斯坦福大学',     N'美国',   N'https://www.stanford.edu',  N'世界顶尖研究型大学'),
(N'清华大学',       N'中国',   N'https://www.tsinghua.edu.cn', N'中国顶尖综合性大学'),
(N'麻省理工学院',   N'美国',   N'https://www.mit.edu',       N'以理工科著称的世界名校'),
(N'北京大学',       N'中国',   N'https://www.pku.edu.cn',    N'中国著名综合性大学'),
(N'谷歌',           N'美国',   N'https://grow.google',       N'提供职业认证课程的科技公司');
GO

/* ---------------- 教师（InstID 按机构名查找）---------------- */
INSERT INTO dbo.Teachers (Name, Gender, InstID, ResearchArea, Bio, AvatarUrl) VALUES
(N'吴恩达', N'男', (SELECT InstID FROM dbo.Institutions WHERE Name=N'斯坦福大学'),   N'机器学习、深度学习', N'人工智能领域著名学者，Coursera 联合创始人。', N'https://i.pravatar.cc/150?img=11'),
(N'李飞飞', N'女', (SELECT InstID FROM dbo.Institutions WHERE Name=N'斯坦福大学'),   N'计算机视觉',         N'ImageNet 项目发起人，计算机视觉权威。',       N'https://i.pravatar.cc/150?img=5'),
(N'郑莉',   N'女', (SELECT InstID FROM dbo.Institutions WHERE Name=N'清华大学'),     N'程序设计、软件工程', N'清华大学计算机系教授，C++ 程序设计名师。',     N'https://i.pravatar.cc/150?img=20'),
(N'张三',   N'男', (SELECT InstID FROM dbo.Institutions WHERE Name=N'清华大学'),     N'数据库系统',         N'数据库与大数据方向教授。',                     N'https://i.pravatar.cc/150?img=12'),
(N'Robert', N'男', (SELECT InstID FROM dbo.Institutions WHERE Name=N'麻省理工学院'), N'算法与数据结构',     N'MIT 算法导论主讲教师。',                       N'https://i.pravatar.cc/150?img=13'),
(N'Sarah',  N'女', (SELECT InstID FROM dbo.Institutions WHERE Name=N'麻省理工学院'), N'人机交互、设计',     N'用户体验与交互设计专家。',                     N'https://i.pravatar.cc/150?img=9'),
(N'王伟',   N'男', (SELECT InstID FROM dbo.Institutions WHERE Name=N'北京大学'),     N'自然语言处理',       N'北大 NLP 实验室负责人。',                       N'https://i.pravatar.cc/150?img=14'),
(N'Emily',  N'女', (SELECT InstID FROM dbo.Institutions WHERE Name=N'谷歌'),         N'数据分析、产品',     N'谷歌数据分析认证课程讲师。',                   N'https://i.pravatar.cc/150?img=16');
GO

/* ---------------- 课程（InstID 按机构名查找）----------------
   Rating / EnrollmentCount 为演示初值，触发器会在评论/收藏变化时重算 */
INSERT INTO dbo.Courses
   (Title, Description, InstID, Category, Difficulty, DurationHours, CoverUrl, Platform, Rating, ReviewCount, EnrollmentCount)
VALUES
(N'机器学习',       N'吴恩达经典机器学习入门课程，涵盖监督学习与无监督学习。', (SELECT InstID FROM dbo.Institutions WHERE Name=N'斯坦福大学'),   N'编程', N'中级', 60.0, N'https://picsum.photos/seed/ml/400/225',   N'Coursera', 4.9, 0, 320),
(N'深度学习专项',   N'神经网络、CNN、RNN、Transformer 等深度学习核心内容。',   (SELECT InstID FROM dbo.Institutions WHERE Name=N'斯坦福大学'),   N'编程', N'高级', 120.0,N'https://picsum.photos/seed/dl/400/225',   N'Coursera', 4.8, 0, 210),
(N'计算机视觉导论', N'图像分类、目标检测、语义分割的原理与实践。',             (SELECT InstID FROM dbo.Institutions WHERE Name=N'斯坦福大学'),   N'编程', N'高级', 80.0, N'https://picsum.photos/seed/cv/400/225',   N'edX',      4.7, 0, 150),
(N'C++ 程序设计',   N'面向对象程序设计基础，使用 C++ 语言。',                   (SELECT InstID FROM dbo.Institutions WHERE Name=N'清华大学'),     N'编程', N'初级', 54.0, N'https://picsum.photos/seed/cpp/400/225',  N'学堂在线', 4.6, 0, 280),
(N'数据库系统原理', N'关系模型、SQL、事务、索引与查询优化。',                   (SELECT InstID FROM dbo.Institutions WHERE Name=N'清华大学'),     N'编程', N'中级', 48.0, N'https://picsum.photos/seed/db/400/225',   N'学堂在线', 4.5, 0, 190),
(N'算法导论',       N'排序、图算法、动态规划等经典算法分析。',                 (SELECT InstID FROM dbo.Institutions WHERE Name=N'麻省理工学院'), N'编程', N'高级', 96.0, N'https://picsum.photos/seed/algo/400/225', N'edX',      4.9, 0, 175),
(N'人机交互设计',   N'以用户为中心的设计方法与可用性评估。',                   (SELECT InstID FROM dbo.Institutions WHERE Name=N'麻省理工学院'), N'设计', N'中级', 40.0, N'https://picsum.photos/seed/hci/400/225',  N'Coursera', 4.4, 0, 95),
(N'自然语言处理',   N'词向量、序列模型与大语言模型基础。',                     (SELECT InstID FROM dbo.Institutions WHERE Name=N'北京大学'),     N'编程', N'高级', 72.0, N'https://picsum.photos/seed/nlp/400/225',  N'学堂在线', 4.6, 0, 130),
(N'数据分析基础',   N'用电子表格与可视化进行数据分析。',                       (SELECT InstID FROM dbo.Institutions WHERE Name=N'谷歌'),         N'管理', N'初级', 36.0, N'https://picsum.photos/seed/da/400/225',   N'Coursera', 4.3, 0, 410),
(N'产品管理入门',   N'产品生命周期、需求分析与路线图规划。',                   (SELECT InstID FROM dbo.Institutions WHERE Name=N'谷歌'),         N'管理', N'初级', 30.0, N'https://picsum.photos/seed/pm/400/225',   N'Coursera', 4.2, 0, 88),
(N'UI 视觉设计',    N'色彩、排版与界面视觉规范。',                             (SELECT InstID FROM dbo.Institutions WHERE Name=N'麻省理工学院'), N'设计', N'初级', 28.0, N'https://picsum.photos/seed/ui/400/225',   N'edX',      4.1, 0, 60),
(N'英语学术写作',   N'科技论文写作方法与表达规范。',                           (SELECT InstID FROM dbo.Institutions WHERE Name=N'北京大学'),     N'语言', N'中级', 24.0, N'https://picsum.photos/seed/eng/400/225',  N'学堂在线', 4.0, 0, 45);
GO

/* ---------------- 课程-教师 关系（按名称查找）---------------- */
INSERT INTO dbo.CourseTeachers (CourseID, TeacherID)
SELECT c.CourseID, t.TeacherID
FROM (VALUES
    (N'机器学习',       N'吴恩达'),
    (N'深度学习专项',   N'吴恩达'),
    (N'深度学习专项',   N'李飞飞'),
    (N'计算机视觉导论', N'李飞飞'),
    (N'C++ 程序设计',   N'郑莉'),
    (N'数据库系统原理', N'张三'),
    (N'算法导论',       N'Robert'),
    (N'人机交互设计',   N'Sarah'),
    (N'自然语言处理',   N'王伟'),
    (N'数据分析基础',   N'Emily'),
    (N'产品管理入门',   N'Emily'),
    (N'UI 视觉设计',    N'Sarah'),
    (N'英语学术写作',   N'王伟')
) AS m(CourseTitle, TeacherName)
JOIN dbo.Courses  c ON c.Title = m.CourseTitle
JOIN dbo.Teachers t ON t.Name  = m.TeacherName;
GO

PRINT '== 05_seed 完成：机构/教师/课程/关系 参考数据已插入 ==';
GO
