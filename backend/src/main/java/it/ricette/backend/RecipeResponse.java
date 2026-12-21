package it.ricette.backend;

record RecipeResponse(Long id, String name, String category, String ingredients, String instructions) {}
