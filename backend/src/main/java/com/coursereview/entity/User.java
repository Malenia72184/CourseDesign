package com.coursereview.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "Users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "UserID")
    private Integer id;

    @Column(name = "Username", nullable = false, unique = true)
    private String username;

    @JsonIgnore
    @Column(name = "Password", nullable = false)
    private String password;

    @Column(name = "Email")
    private String email;

    @Column(name = "Occupation")
    private String occupation;

    @Column(name = "RegisterDate", insertable = false, updatable = false)
    private LocalDateTime registerDate;

    @Column(name = "AvatarUrl")
    private String avatarUrl;

    @Column(name = "Role", nullable = false)
    private String role = "USER";
}
