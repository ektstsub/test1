package it.ricette.backend;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;

@Entity
class Recipe {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String category;

    @Lob
    @Column(nullable = false)
    private String ingredients;

    @Lob
    @Column(nullable = false)
    private String instructions;

    protected Recipe() {}

    Recipe(RecipeInput input) {
        update(input);
    }

    void update(RecipeInput input) {
        this.name = input.name();
        this.category = input.category();
        this.ingredients = input.ingredients();
        this.instructions = input.instructions();
    }

    RecipeResponse response() {
        return new RecipeResponse(id, name, category, ingredients, instructions);
    }
}
