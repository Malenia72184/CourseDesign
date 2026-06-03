/* =====================================================================
   03_procedures.sql  —  存储过程
   ===================================================================== */
USE CourseReviewDB;
GO

IF OBJECT_ID('dbo.GetCourseComments', 'P')        IS NOT NULL DROP PROCEDURE dbo.GetCourseComments;
GO
IF OBJECT_ID('dbo.GetTeacherCourses', 'P')        IS NOT NULL DROP PROCEDURE dbo.GetTeacherCourses;
GO
IF OBJECT_ID('dbo.RecommendCoursesByUser', 'P')   IS NOT NULL DROP PROCEDURE dbo.RecommendCoursesByUser;
GO

/* ---- 存储过程 1：按课程名称查询全部评论 ---- */
CREATE PROCEDURE dbo.GetCourseComments
    @CourseTitle NVARCHAR(200)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        r.ReviewID,
        c.Title       AS CourseTitle,
        u.Username    AS Reviewer,
        r.Score,
        r.Comment,
        r.ReviewDate
    FROM dbo.Reviews r
    JOIN dbo.Courses c ON r.CourseID = c.CourseID
    JOIN dbo.Users   u ON r.UserID   = u.UserID
    WHERE c.Title LIKE '%' + @CourseTitle + '%'
    ORDER BY r.ReviewDate DESC;
END
GO

/* ---- 存储过程 2：按教师姓名查询其讲授的所有课程 ---- */
CREATE PROCEDURE dbo.GetTeacherCourses
    @TeacherName NVARCHAR(80)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        t.TeacherID,
        t.Name        AS TeacherName,
        c.CourseID,
        c.Title       AS CourseTitle,
        c.Category,
        c.Difficulty,
        c.Rating,
        c.EnrollmentCount,
        c.CoverUrl
    FROM dbo.Teachers t
    JOIN dbo.CourseTeachers ct ON t.TeacherID = ct.TeacherID
    JOIN dbo.Courses c         ON ct.CourseID = c.CourseID
    WHERE t.Name LIKE '%' + @TeacherName + '%'
    ORDER BY c.Rating DESC;
END
GO

/* ---- 存储过程 3：根据用户ID和最低评分，推荐未收藏的高分课程 ---- */
CREATE PROCEDURE dbo.RecommendCoursesByUser
    @UserID    INT,
    @MinRating DECIMAL(3,2) = 4.0,
    @TopN      INT = 10
AS
BEGIN
    SET NOCOUNT ON;
    SELECT TOP (@TopN)
        c.CourseID,
        c.Title,
        c.Category,
        c.Difficulty,
        c.Platform,
        c.Rating,
        c.EnrollmentCount,
        c.CoverUrl,
        -- 热度评分：评分 × log(收藏数+1)
        CAST(c.Rating * LOG(c.EnrollmentCount + 1) AS DECIMAL(10,4)) AS HotScore
    FROM dbo.Courses c
    WHERE c.Rating >= @MinRating
      AND NOT EXISTS (
            SELECT 1 FROM dbo.Favorites f
            WHERE f.UserID = @UserID AND f.CourseID = c.CourseID
      )
    ORDER BY HotScore DESC, c.Rating DESC;
END
GO

PRINT '== 03_procedures 完成：3 个存储过程已创建 ==';
GO
