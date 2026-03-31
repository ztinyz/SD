package com.andrei.demo.service;

import com.andrei.demo.exception.DeletionBlockedException;
import com.andrei.demo.exception.InvalidMeetingScheduleException;
import com.andrei.demo.exception.ResourceNotFoundException;
import com.andrei.demo.model.meeting.Meeting;
import com.andrei.demo.model.meeting.MeetingCreateDTO;
import com.andrei.demo.model.meeting.MeetingPatchDTO;
import com.andrei.demo.repository.MeetingRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Service
@AllArgsConstructor
public class MeetingService {
    private final MeetingRepository meetingRepository;

    public List<Meeting> getMeetings() {
        return meetingRepository.findAll();
    }

    public Meeting addMeeting(MeetingCreateDTO dto) {
        validateTimeRange(dto.getStartTime(), dto.getEndTime());
        Meeting meeting = new Meeting();
        meeting.setName(dto.getName());
        meeting.setStartTime(dto.getStartTime());
        meeting.setEndTime(dto.getEndTime());
        return meetingRepository.save(meeting);
    }

    public Meeting updateMeeting(UUID uuid, Meeting meeting) {
        Meeting existing = meetingRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Meeting", uuid));
        validateTimeRange(meeting.getStartTime(), meeting.getEndTime());
        existing.setName(meeting.getName());
        existing.setStartTime(meeting.getStartTime());
        existing.setEndTime(meeting.getEndTime());
        return meetingRepository.save(existing);
    }

    public Meeting patchMeeting(UUID uuid, MeetingPatchDTO patch) {
        Meeting existing = meetingRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Meeting", uuid));

        LocalTime mergedStart = patch.getStartTime() != null ? patch.getStartTime() : existing.getStartTime();
        LocalTime mergedEnd = patch.getEndTime() != null ? patch.getEndTime() : existing.getEndTime();
        validateTimeRange(mergedStart, mergedEnd);

        if (patch.getName() != null) {
            existing.setName(patch.getName());
        }
        if (patch.getStartTime() != null) {
            existing.setStartTime(patch.getStartTime());
        }
        if (patch.getEndTime() != null) {
            existing.setEndTime(patch.getEndTime());
        }

        return meetingRepository.save(existing);
    }

    public void deleteMeeting(UUID uuid) {
        if (!meetingRepository.existsById(uuid)) {
            throw new ResourceNotFoundException("Meeting", uuid);
        }
        long assignments = meetingRepository.countPersonAssignmentsByMeetingId(uuid);
        if (assignments > 0) {
            throw new DeletionBlockedException(
                    "MEETING_IN_USE",
                    "Cannot delete this meeting: it is still assigned to one or more managers. "
                            + "Remove those assignments in M-Connections first."
            );
        }
        meetingRepository.deleteById(uuid);
    }

    public Meeting getMeetingById(UUID uuid) {
        return meetingRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Meeting", uuid));
    }

    private void validateTimeRange(LocalTime start, LocalTime end) {
        if (start == null || end == null) {
            throw new InvalidMeetingScheduleException("Start and end time are required");
        }
        if (!end.isAfter(start)) {
            throw new InvalidMeetingScheduleException("End time must be after start time");
        }
    }
}
