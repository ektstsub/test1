package it.ricette.backend;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

record RecipeInput(
    @NotBlank @Size(max = 255) String name,
    @NotBlank @Size(max = 255) String category,
    @NotBlank String ingredients,
    @NotBlank String instructions
) {}
