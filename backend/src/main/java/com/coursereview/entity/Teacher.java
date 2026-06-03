package com.coursereview.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "Teachers")
public class Teacher {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "TeacherID")
    private Integer id;

    @Column(name = "Name", nullable = false)
    private String name;

    @Column(name = "Gender")
    private String gender;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "InstID")
    @JsonIgnoreProperties({"description"})
    private Institution institution;

    @Column(name = "ResearchArea")
    private String researchArea;

    @Column(name = "Bio")
    private String bio;

    @Column(name = "AvatarUrl")
    private String avatarUrl;
}
