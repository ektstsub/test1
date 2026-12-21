import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Recipe, RecipeApi } from './recipe-api';

@Component({
  selector: 'app-recipe-detail',
  imports: [RouterLink],
  template: `
    <article class="detail">
      <a class="back-link" routerLink="/">← Torna a tutte le ricette</a>
      @if (state() === 'loading') { <p role="status">Caricamento della ricetta…</p> }
      @if (state() === 'not-found') { <p class="notice" role="alert">Questa ricetta non esiste.</p> }
      @if (state() === 'error') { <p class="notice" role="alert">Non è stato possibile caricare la ricetta. Controlla la connessione e riprova.</p> }
      @if (recipe(); as item) {
        <header class="detail-heading">
          <p class="eyebrow">Dal ricettario</p>
          <h1>{{ item.name }}</h1>
          <p class="detail-category"><span>Categoria</span> {{ item.category }}</p>
        </header>
        <div class="detail-body">
          <section><h2>Ingredienti</h2><p class="preserve-lines">{{ item.ingredients }}</p></section>
          <section><h2>Procedimento</h2><p class="preserve-lines">{{ item.instructions }}</p></section>
        </div>
      }
    </article>
  `,
})
export class RecipeDetail implements OnInit {
  private readonly api = inject(RecipeApi);
  private readonly route = inject(ActivatedRoute);
  recipe = signal<Recipe | null>(null);
  state = signal<'loading' | 'ready' | 'not-found' | 'error'>('loading');

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.recipe.set(null);
      this.state.set('loading');
      const id = params.get('id');
      if (!id) { this.state.set('not-found'); return; }
      this.api.get(id).subscribe({
        next: recipe => { this.recipe.set(recipe); this.state.set('ready'); },
        error: (error: HttpErrorResponse) => { this.state.set(error.status === 404 ? 'not-found' : 'error'); },
      });
    });
  }
}
