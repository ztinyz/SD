package com.andrei.demo.model.person;

import com.andrei.demo.validator.StrongPassword;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Partial update: only non-null fields are applied. Omitted JSON properties stay unchanged.
 * When a field is present, it must satisfy the same shape rules as create/update.
 */
@Data
public class PersonPatchDTO {
    @Size(min = 2, max = 100, message =
            "Name should be between 2 and 100 characters")
    private String name;

    @Min(value = 0, message = "Age must be at least 0")
    @Max(value = 150, message = "Age must be at most 150")
    private Integer age;

    @Email(message = "Email must be a valid address")
    private String email;

    @StrongPassword(message =
            "Password must contain at least 8 characters, including uppercase, " +
                    "lowercase, digit, and special character")
    private String password;

    private PersonType type;
}
