package com.coursereview.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "Favorites")
public class Favorite {

    @EmbeddedId
    private FavoriteId id;

    @MapsId("courseId")
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "CourseID")
    @JsonIgnoreProperties({"description", "teachers", "institution"})
    private Course course;

    @Column(name = "FavoriteTime", insertable = false, updatable = false)
    private LocalDateTime favoriteTime;

    @Column(name = "Progress", nullable = false)
    private BigDecimal progress = BigDecimal.ZERO;

    @Column(name = "Completed", nullable = false)
    private Boolean completed = false;
}
