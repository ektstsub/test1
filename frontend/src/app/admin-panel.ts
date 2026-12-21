import { HttpErrorResponse } from '@angular/common/http';
import { Component, EventEmitter, inject, Input, OnInit, Output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { switchMap } from 'rxjs';
import { Recipe, RecipeApi } from './recipe-api';

@Component({
  selector: 'app-admin-panel',
  imports: [ReactiveFormsModule],
  template: `
    <section class="admin" aria-labelledby="admin-title">
      <div class="admin-heading">
        <div><p class="eyebrow">Per chi cura la raccolta</p><h2 id="admin-title">Gestisci le ricette</h2></div>
        @if (session() === 'anonymous') {
          <button type="button" class="button secondary" (click)="showLogin.set(!showLogin())" [attr.aria-expanded]="showLogin()">Accedi</button>
        }
        @if (session() === 'authenticated') {
          <button type="button" class="button secondary" (click)="logout()" [disabled]="busy()">Esci</button>
        }
      </div>
      @if (message()) { <p class="notice" role="alert">{{ message() }}</p> }
      @if (success()) { <p class="success" role="status">{{ success() }}</p> }
      @if (session() === 'checking') { <p role="status">Verifica accesso…</p> }
      @if (session() === 'error') { <button type="button" class="text-button" (click)="checkSession()">Riprova accesso</button> }
      @if (session() === 'anonymous' && showLogin()) {
        <form class="editor" [formGroup]="loginForm" (ngSubmit)="login()" novalidate>
          <h3>Accesso amministratore</h3>
          <label for="username">Nome utente</label>
          <input id="username" formControlName="username" autocomplete="username" required>
          <label for="password">Password</label>
          <input id="password" type="password" formControlName="password" autocomplete="current-password" required>
          <button class="button primary" type="submit" [disabled]="busy()">Accedi</button>
        </form>
      }
      @if (session() === 'authenticated') {
        <div class="admin-actions">
          <button type="button" class="button primary" (click)="newRecipe()">Nuova ricetta</button>
          @for (recipe of recipes; track recipe.id) {
            <button type="button" class="edit-button" (click)="edit(recipe)">Modifica {{ recipe.name }}</button>
          }
        </div>
        @if (showEditor()) {
          <form class="editor" [formGroup]="recipeForm" (ngSubmit)="save()" novalidate>
            <h3>{{ editingId() === null ? 'Nuova ricetta' : 'Modifica ricetta' }}</h3>
            <label for="name">Nome</label>
            <input id="name" formControlName="name" required [attr.aria-invalid]="invalid('name')" [attr.aria-describedby]="invalid('name') ? 'name-error' : null">
            @if (invalid('name')) { <span id="name-error" class="field-error" role="alert">Inserisci un nome (massimo 255 caratteri).</span> }
            <label for="category">Categoria</label>
            <input id="category" formControlName="category" required [attr.aria-invalid]="invalid('category')" [attr.aria-describedby]="invalid('category') ? 'category-error' : null">
            @if (invalid('category')) { <span id="category-error" class="field-error" role="alert">Inserisci una categoria (massimo 255 caratteri).</span> }
            <label for="ingredients">Ingredienti</label>
            <textarea id="ingredients" formControlName="ingredients" rows="5" required [attr.aria-invalid]="invalid('ingredients')" [attr.aria-describedby]="invalid('ingredients') ? 'ingredients-error' : null"></textarea>
            @if (invalid('ingredients')) { <span id="ingredients-error" class="field-error" role="alert">Inserisci gli ingredienti.</span> }
            <label for="instructions">Procedimento</label>
            <textarea id="instructions" formControlName="instructions" rows="7" required [attr.aria-invalid]="invalid('instructions')" [attr.aria-describedby]="invalid('instructions') ? 'instructions-error' : null"></textarea>
            @if (invalid('instructions')) { <span id="instructions-error" class="field-error" role="alert">Inserisci il procedimento.</span> }
            <div class="form-actions"><button class="button primary" type="submit" [disabled]="busy()">Salva ricetta</button>
              <button class="button secondary" type="button" (click)="showEditor.set(false)">Annulla</button></div>
          </form>
        }
      }
    </section>
  `,
})
export class AdminPanel implements OnInit {
  @Input() recipes: Recipe[] = [];
  @Output() changed = new EventEmitter<void>();
  private readonly api = inject(RecipeApi);
  private readonly fb = inject(FormBuilder).nonNullable;
  session = signal<'checking' | 'anonymous' | 'authenticated' | 'error'>('checking');
  message = signal('');
  success = signal('');
  busy = signal(false);
  showLogin = signal(false);
  showEditor = signal(false);
  editingId = signal<number | null>(null);
  submitted = signal(false);
  loginForm = this.fb.group({ username: ['', Validators.required], password: ['', Validators.required] });
  recipeForm = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(255)]],
    category: ['', [Validators.required, Validators.maxLength(255)]],
    ingredients: ['', Validators.required],
    instructions: ['', Validators.required],
  });

  ngOnInit(): void { this.checkSession(); }
  checkSession(): void {
    this.session.set('checking');
    this.message.set('');
    this.api.session().subscribe({
      next: result => this.session.set(result.authenticated ? 'authenticated' : 'anonymous'),
      error: () => { this.session.set('error'); this.message.set("Non è possibile verificare l'accesso. Controlla la connessione e riprova."); },
    });
  }
  login(): void {
    this.message.set('');
    if (this.loginForm.invalid) { this.message.set('Inserisci nome utente e password.'); return; }
    this.busy.set(true);
    const { username, password } = this.loginForm.getRawValue();
    this.api.csrf().pipe(switchMap(token => this.api.login(username, password, token)),
      switchMap(() => this.api.csrf())).subscribe({
      next: () => { this.busy.set(false); this.loginForm.reset(); this.showLogin.set(false); this.session.set('authenticated'); },
      error: (error: HttpErrorResponse) => { this.busy.set(false); this.message.set(error.status === 401 ? 'Credenziali non valide.' : "Accesso non disponibile. Riprova."); },
    });
  }
  logout(): void {
    this.busy.set(true);
    this.message.set('');
    this.api.csrf().pipe(switchMap(token => this.api.logout(token))).subscribe({
      next: () => {
        this.session.set('anonymous'); this.showEditor.set(false); this.busy.set(false);
        this.success.set('Disconnessione effettuata.');
        this.api.csrf().subscribe({ error: () => this.message.set('Sessione terminata, ma non è possibile preparare un nuovo accesso.') });
      },
      error: () => { this.busy.set(false); this.message.set('Disconnessione non riuscita. Riprova.'); },
    });
  }
  newRecipe(): void { this.editingId.set(null); this.recipeForm.reset(); this.openEditor(); }
  edit(recipe: Recipe): void {
    this.editingId.set(recipe.id);
    this.recipeForm.setValue({ name: recipe.name, category: recipe.category, ingredients: recipe.ingredients, instructions: recipe.instructions });
    this.openEditor();
  }
  private openEditor(): void { this.submitted.set(false); this.message.set(''); this.success.set(''); this.showEditor.set(true); }
  invalid(field: keyof typeof this.recipeForm.controls): boolean {
    const control = this.recipeForm.controls[field];
    return this.submitted() && (control.invalid || !control.value.trim());
  }
  save(): void {
    this.submitted.set(true);
    this.message.set('');
    this.success.set('');
    if (this.recipeForm.invalid || Object.values(this.recipeForm.getRawValue()).some(value => !value.trim())) return;
    this.busy.set(true);
    this.api.csrf().pipe(switchMap(token => this.api.save(this.recipeForm.getRawValue(), this.editingId(), token))).subscribe({
      next: () => { this.busy.set(false); this.showEditor.set(false); this.success.set('Ricetta salvata.'); this.changed.emit(); },
      error: (error: HttpErrorResponse) => {
        this.busy.set(false);
        if (error.status === 401) { this.session.set('anonymous'); this.showLogin.set(true); }
        this.message.set(error.status === 401 ? 'Sessione scaduta. Accedi di nuovo per salvare.' :
          error.status === 403 ? 'Salvataggio non autorizzato. Ricarica la pagina e riprova.' :
          'Salvataggio non riuscito. Controlla i dati e riprova.');
      },
    });
  }
}
