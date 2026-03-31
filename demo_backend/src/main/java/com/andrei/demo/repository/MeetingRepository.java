package com.andrei.demo.repository;

import com.andrei.demo.model.meeting.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface MeetingRepository extends JpaRepository<Meeting, UUID> {

    @Query(value = "SELECT COUNT(*) FROM person_meeting WHERE meeting_id = :meetingId", nativeQuery = true)
    long countPersonAssignmentsByMeetingId(@Param("meetingId") UUID meetingId);
}
