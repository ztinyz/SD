package com.andrei.demo.repository;

import com.andrei.demo.model.machinery.Machinery;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MachineryRepository extends JpaRepository<Machinery, UUID> {
    Optional<Machinery> findByType(String type);

    // JPA Derived Query
    Optional<Machinery> findByTypeAndBrand(String type, String brand);

    // find machinery whose type starts or ends with the given string:
    // JPA derived query and JPQL query
    @Query("SELECT m FROM Machinery m WHERE m.type LIKE ?1% OR m.type LIKE %?1")
    List<Machinery> findByTypeApproximate(String type);

    List<Machinery> findByTypeStartingWithOrTypeEndingWith(String start, String end);

    @Query(value = "SELECT COUNT(*) FROM person_machinery WHERE machinery_id = :machineryId", nativeQuery = true)
    long countPersonAssignmentsByMachineryId(@Param("machineryId") UUID machineryId);
}
