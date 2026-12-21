import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Recipe, RecipeApi } from './recipe-api';
import { AdminPanel } from './admin-panel';

@Component({
  selector: 'app-recipe-list',
  imports: [RouterLink, AdminPanel],
  template: `
    <section class="intro">
      <div>
        <p class="eyebrow">Una raccolta da sfogliare</p>
        <h1>Le ricette,<br><em>come piacciono a noi.</em></h1>
        <p class="intro-text">Ingredienti, idee e procedimenti da ritrovare ogni volta che vuoi cucinare.</p>
      </div>
      <div class="intro-stamp" aria-hidden="true"><span>BUONA</span><strong>cucina</strong><span>OGNI GIORNO</span></div>
    </section>
    <section class="collection" aria-labelledby="collection-title">
      <div class="section-heading">
        <div><p class="eyebrow">La raccolta</p><h2 id="collection-title">Tutte le ricette</h2></div>
        @if (state() === 'ready') { <span class="count">{{ recipes().length }} {{ recipes().length === 1 ? 'ricetta' : 'ricette' }}</span> }
      </div>
      @if (state() === 'loading') { <p role="status">Caricamento delle ricette…</p> }
      @if (state() === 'error') {
        <div class="notice" role="alert">Non è stato possibile caricare le ricette. Controlla la connessione e riprova.
          <button type="button" class="text-button" (click)="load()">Riprova</button>
        </div>
      }
      @if (state() === 'ready' && recipes().length === 0) {
        <div class="empty"><span aria-hidden="true">✳</span><p>La raccolta è ancora vuota.</p></div>
      }
      @if (state() === 'ready' && recipes().length > 0) {
        <ul class="recipe-grid">
          @for (recipe of recipes(); track recipe.id) {
            <li><a class="recipe-card" [routerLink]="['/ricette', recipe.id]">
              <span class="card-category">{{ recipe.category }}</span>
              <span class="card-title">{{ recipe.name }}</span>
              <span class="card-action">Leggi la ricetta <span aria-hidden="true">↗</span></span>
            </a></li>
          }
        </ul>
      }
    </section>
    <app-admin-panel [recipes]="recipes()" (changed)="load()" />
  `,
})
export class RecipeList implements OnInit {
  private readonly api = inject(RecipeApi);
  recipes = signal<Recipe[]>([]);
  state = signal<'loading' | 'ready' | 'error'>('loading');

  ngOnInit(): void { this.load(); }

  load(): void {
    this.state.set('loading');
    this.api.list().subscribe({
      next: (recipes) => { this.recipes.set(recipes); this.state.set('ready'); },
      error: () => { this.state.set('error'); },
    });
  }
}
