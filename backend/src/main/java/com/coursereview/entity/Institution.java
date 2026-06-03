package com.coursereview.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "Institutions")
public class Institution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "InstID")
    private Integer id;

    @Column(name = "Name", nullable = false)
    private String name;

    @Column(name = "Country")
    private String country;

    @Column(name = "Website")
    private String website;

    @Column(name = "Description")
    private String description;
}
