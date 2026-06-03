/* =====================================================================
   02_views.sql  —  视图
   ===================================================================== */
USE CourseReviewDB;
GO

IF OBJECT_ID('dbo.HighRatedCoursesView', 'V')   IS NOT NULL DROP VIEW dbo.HighRatedCoursesView;
GO
IF OBJECT_ID('dbo.TeacherCourseStatsView', 'V') IS NOT NULL DROP VIEW dbo.TeacherCourseStatsView;
GO
IF OBJECT_ID('dbo.UserActivitySummaryView', 'V') IS NOT NULL DROP VIEW dbo.UserActivitySummaryView;
GO

/* ---- 视图 1：热门课程（评分≥4.5 且 学习人数≥50）---- */
CREATE VIEW dbo.HighRatedCoursesView AS
SELECT
    c.CourseID,
    c.Title,
    c.Category,
    c.Difficulty,
    c.Platform,
    c.Rating,
    c.ReviewCount,
    c.EnrollmentCount,
    c.CoverUrl,
    i.Name AS Institution
FROM dbo.Courses c
LEFT JOIN dbo.Institutions i ON c.InstID = i.InstID
WHERE c.Rating >= 4.5 AND c.EnrollmentCount >= 50;
GO

/* ---- 视图 2：教师授课统计（课程数、平均评分、总学习人数）---- */
CREATE VIEW dbo.TeacherCourseStatsView AS
SELECT
    t.TeacherID,
    t.Name                                  AS TeacherName,
    i.Name                                  AS Institution,
    COUNT(DISTINCT ct.CourseID)             AS CourseCount,
    CAST(ISNULL(AVG(c.Rating), 0) AS DECIMAL(3,2)) AS AvgRating,
    ISNULL(SUM(c.EnrollmentCount), 0)       AS TotalEnrollment
FROM dbo.Teachers t
LEFT JOIN dbo.Institutions   i  ON t.InstID = i.InstID
LEFT JOIN dbo.CourseTeachers ct ON t.TeacherID = ct.TeacherID
LEFT JOIN dbo.Courses        c  ON ct.CourseID = c.CourseID
GROUP BY t.TeacherID, t.Name, i.Name;
GO

/* ---- 视图 3：用户活动汇总（评论数、收藏数、笔记数）---- */
CREATE VIEW dbo.UserActivitySummaryView AS
SELECT
    u.UserID,
    u.Username,
    u.Occupation,
    (SELECT COUNT(*) FROM dbo.Reviews   r WHERE r.UserID = u.UserID) AS ReviewCount,
    (SELECT COUNT(*) FROM dbo.Favorites f WHERE f.UserID = u.UserID) AS FavoriteCount,
    (SELECT COUNT(*) FROM dbo.Notes     n WHERE n.UserID = u.UserID) AS NoteCount
FROM dbo.Users u;
GO

PRINT '== 02_views 完成：3 个视图已创建 ==';
GO
