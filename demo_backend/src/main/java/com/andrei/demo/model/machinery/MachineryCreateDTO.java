package com.andrei.demo.model.machinery;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class MachineryCreateDTO {
    @NotBlank(message = "Type is required")
    private String type;

    @NotBlank(message = "Brand is required")
    private String brand;

    @NotBlank(message = "Model is required")
    private String model;

    @NotNull(message = "Output is required")
    private Double output;
}
