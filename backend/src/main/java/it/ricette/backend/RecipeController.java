package it.ricette.backend;

import java.net.URI;
import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/recipes")
class RecipeController {
    private final RecipeRepository repository;

    RecipeController(RecipeRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    List<RecipeResponse> list() {
        return repository.findAll().stream().map(Recipe::response).toList();
    }

    @GetMapping("/{id}")
    RecipeResponse get(@PathVariable Long id) {
        return find(id).response();
    }

    @PostMapping
    ResponseEntity<RecipeResponse> create(@Valid @RequestBody RecipeInput input) {
        RecipeResponse saved = repository.saveAndFlush(new Recipe(input)).response();
        return ResponseEntity.created(URI.create("/api/recipes/" + saved.id())).body(saved);
    }

    @PutMapping("/{id}")
    RecipeResponse update(@PathVariable Long id, @Valid @RequestBody RecipeInput input) {
        Recipe recipe = find(id);
        recipe.update(input);
        return repository.saveAndFlush(recipe).response();
    }

    private Recipe find(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ricetta non trovata"));
    }
}
