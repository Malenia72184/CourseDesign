package com.coursereview.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "Notes")
public class Note {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "NoteID")
    private Integer id;

    @Column(name = "UserID", nullable = false)
    private Integer userId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "CourseID", nullable = false, insertable = false, updatable = false)
    @JsonIgnoreProperties({"description", "teachers", "institution"})
    private Course course;

    @Column(name = "CourseID", nullable = false)
    private Integer courseId;

    @Column(name = "Chapter")
    private String chapter;

    @Column(name = "Content", nullable = false)
    private String content;

    @Column(name = "CreateTime", insertable = false, updatable = false)
    private LocalDateTime createTime;

    @Column(name = "UpdateTime")
    private LocalDateTime updateTime;
}
