package com.coursereview.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Getter
@Setter
@Entity
@Table(name = "Courses")
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "CourseID")
    private Integer id;

    @Column(name = "Title", nullable = false)
    private String title;

    @Column(name = "Description")
    private String description;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "InstID")
    @JsonIgnoreProperties({"description"})
    private Institution institution;

    @Column(name = "Category", nullable = false)
    private String category;

    @Column(name = "Difficulty", nullable = false)
    private String difficulty;

    @Column(name = "DurationHours")
    private BigDecimal durationHours;

    @Column(name = "CoverUrl")
    private String coverUrl;

    @Column(name = "Platform")
    private String platform;

    @Column(name = "Rating", insertable = false, updatable = false)
    private BigDecimal rating;

    @Column(name = "ReviewCount", insertable = false, updatable = false)
    private Integer reviewCount;

    @Column(name = "EnrollmentCount", insertable = false, updatable = false)
    private Integer enrollmentCount;

    @Column(name = "CreatedAt", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
            name = "CourseTeachers",
            joinColumns = @JoinColumn(name = "CourseID"),
            inverseJoinColumns = @JoinColumn(name = "TeacherID")
    )
    @JsonIgnoreProperties({"bio"})
    private Set<Teacher> teachers = new HashSet<>();
}
