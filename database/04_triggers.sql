/* =====================================================================
   04_triggers.sql  —  触发器
   ===================================================================== */
USE CourseReviewDB;
GO

IF OBJECT_ID('dbo.trg_Reviews_UpdateRating', 'TR')   IS NOT NULL DROP TRIGGER dbo.trg_Reviews_UpdateRating;
GO
IF OBJECT_ID('dbo.trg_Favorites_UpdateEnroll', 'TR') IS NOT NULL DROP TRIGGER dbo.trg_Favorites_UpdateEnroll;
GO

/* ---- 触发器 1：评分增/改/删后，自动重算课程的平均评分与评论数 ---- */
CREATE TRIGGER dbo.trg_Reviews_UpdateRating
ON dbo.Reviews
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    -- 收集本次受影响的课程（来自 inserted 与 deleted）
    DECLARE @AffectedCourses TABLE (CourseID INT PRIMARY KEY);
    INSERT INTO @AffectedCourses (CourseID)
    SELECT CourseID FROM inserted
    UNION
    SELECT CourseID FROM deleted;

    UPDATE c
    SET
        c.Rating = CAST(ISNULL(agg.AvgScore, 0) AS DECIMAL(3,2)),
        c.ReviewCount = ISNULL(agg.Cnt, 0)
    FROM dbo.Courses c
    JOIN @AffectedCourses a ON c.CourseID = a.CourseID
    OUTER APPLY (
        SELECT AVG(CAST(r.Score AS DECIMAL(5,2))) AS AvgScore,
               COUNT(*) AS Cnt
        FROM dbo.Reviews r
        WHERE r.CourseID = c.CourseID
    ) agg;
END
GO

/* ---- 触发器 2：收藏增/删后，自动维护课程的学习人数 ----
   采用增量方式（收藏 +1 / 取消 -1），在演示基数之上累加，
   使热门课程的学习人数保持合理规模。 */
CREATE TRIGGER dbo.trg_Favorites_UpdateEnroll
ON dbo.Favorites
AFTER INSERT, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    -- 新增收藏：对应课程 +1
    UPDATE c
    SET c.EnrollmentCount = c.EnrollmentCount + ins.Cnt
    FROM dbo.Courses c
    JOIN (SELECT CourseID, COUNT(*) AS Cnt FROM inserted GROUP BY CourseID) ins
        ON c.CourseID = ins.CourseID;

    -- 取消收藏：对应课程 -1（不低于 0）
    UPDATE c
    SET c.EnrollmentCount = CASE WHEN c.EnrollmentCount - del.Cnt < 0
                                 THEN 0 ELSE c.EnrollmentCount - del.Cnt END
    FROM dbo.Courses c
    JOIN (SELECT CourseID, COUNT(*) AS Cnt FROM deleted GROUP BY CourseID) del
        ON c.CourseID = del.CourseID;
END
GO

PRINT '== 04_triggers 完成：2 个触发器已创建 ==';
GO
