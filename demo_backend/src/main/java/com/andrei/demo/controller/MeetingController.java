package com.andrei.demo.controller;

import com.andrei.demo.model.meeting.Meeting;
import com.andrei.demo.model.meeting.MeetingCreateDTO;
import com.andrei.demo.model.meeting.MeetingPatchDTO;
import com.andrei.demo.service.MeetingService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@AllArgsConstructor
@CrossOrigin
public class MeetingController {
    private final MeetingService meetingService;

    @GetMapping("/meeting")
    public List<Meeting> getMeetings() {
        return meetingService.getMeetings();
    }

    @GetMapping("/meeting/{uuid}")
    public Meeting getMeetingById(@PathVariable UUID uuid) {
        return meetingService.getMeetingById(uuid);
    }

    @PostMapping("/meeting")
    public Meeting addMeeting(@Valid @RequestBody MeetingCreateDTO dto) {
        return meetingService.addMeeting(dto);
    }

    @PutMapping("/meeting/{uuid}")
    public Meeting updateMeeting(@PathVariable UUID uuid, @RequestBody Meeting meeting) {
        return meetingService.updateMeeting(uuid, meeting);
    }

    @PatchMapping("/meeting/{uuid}")
    public Meeting patchMeeting(@PathVariable UUID uuid, @RequestBody MeetingPatchDTO patch) {
        return meetingService.patchMeeting(uuid, patch);
    }

    @DeleteMapping("/meeting/{uuid}")
    public void deleteMeeting(@PathVariable UUID uuid) {
        meetingService.deleteMeeting(uuid);
    }
}
