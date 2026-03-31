package com.andrei.demo.repository;

import com.andrei.demo.model.person.Person;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PersonRepository extends JpaRepository<Person, UUID> {
    Optional<Person> findByEmail(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, UUID id);

    @Query(value = "SELECT COUNT(*) FROM person_machinery WHERE person_id = :personId", nativeQuery = true)
    long countMachineryLinksByPersonId(@Param("personId") UUID personId);

    @Query(value = "SELECT COUNT(*) FROM person_meeting WHERE person_id = :personId", nativeQuery = true)
    long countMeetingLinksByPersonId(@Param("personId") UUID personId);

    // JPA Derived Query
    Optional<Person> findByEmailAndAge(String email, Integer age);

    // find person whose name starts or ends with the given string:
    // JPA derived query and JPQL query
    @Query("SELECT p FROM Person p WHERE p.name LIKE ?1% OR p.name LIKE %?1")
    List<Person> findByNameApproximate(String name);

    List<Person> findByNameStartingWithOrNameEndingWith(String start, String end);
}
