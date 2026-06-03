package com.coursereview.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "Reviews")
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ReviewID")
    private Integer id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "UserID", nullable = false)
    @JsonIgnoreProperties({"email", "occupation", "role", "registerDate"})
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "CourseID", nullable = false)
    @JsonIgnoreProperties({"description", "teachers", "institution"})
    private Course course;

    @Column(name = "Score", nullable = false)
    private Short score;

    @Column(name = "Comment")
    private String comment;

    @Column(name = "ReviewDate", insertable = false, updatable = false)
    private LocalDateTime reviewDate;
}
