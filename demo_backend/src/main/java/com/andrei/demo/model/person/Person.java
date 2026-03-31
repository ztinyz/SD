package com.andrei.demo.model.person;

import com.andrei.demo.model.machinery.Machinery;
import com.andrei.demo.model.meeting.Meeting;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Getter
@Setter
@Table(name = "person")
public class Person {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "password", nullable = false)
    private String password;

    private Integer age;

    @Column(name = "email", nullable = false, unique = true)
    private String email;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false)
    private PersonType type;

    @ManyToMany
    @JoinTable(
            name = "person_machinery",
            joinColumns = @JoinColumn(name = "person_id"),
            inverseJoinColumns = @JoinColumn(name = "machinery_id")
    )
    @JsonIgnoreProperties("supervisors")
    private Set<Machinery> supervisedMachinery = new HashSet<>();

    @ManyToMany
    @JoinTable(
            name = "person_meeting",
            joinColumns = @JoinColumn(name = "person_id"),
            inverseJoinColumns = @JoinColumn(name = "meeting_id")
    )
    @JsonIgnoreProperties("managers")
    private Set<Meeting> managedMeetings = new HashSet<>();
}
