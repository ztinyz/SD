package com.andrei.demo.model.machinery;

import com.andrei.demo.model.person.Person;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Getter
@Setter
@Table(name = "machinery")
public class Machinery {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "type", nullable = false)
    private String type;

    @Column(name = "brand", nullable = false)
    private String brand;

    @Column(name = "model", nullable = false)
    private String model;

    @Column(name = "output", nullable = false)
    private Double output;

    @ManyToMany(mappedBy = "supervisedMachinery")
    @JsonIgnore
    private Set<Person> supervisors = new HashSet<>();
}
