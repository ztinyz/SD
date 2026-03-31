package com.andrei.demo.model.meeting;

import lombok.Data;

import java.time.LocalTime;

/**
 * Partial update: only non-null fields are applied.
 * After merge, start/end times are validated together.
 */
@Data
public class MeetingPatchDTO {
    private String name;
    private LocalTime startTime;
    private LocalTime endTime;
}
