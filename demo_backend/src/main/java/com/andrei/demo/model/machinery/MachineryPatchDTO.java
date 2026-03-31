package com.andrei.demo.model.machinery;

import lombok.Data;

/**
 * Partial update: only non-null fields are applied.
 */
@Data
public class MachineryPatchDTO {
    private String type;
    private String brand;
    private String model;
    private Double output;
}
