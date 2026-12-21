import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AdminPanel } from './admin-panel';

describe('Gestione amministrativa', () => {
  let fixture: ComponentFixture<AdminPanel>;
  let component: AdminPanel;
  let http: HttpTestingController;
  const csrf = { headerName: 'X-CSRF-TOKEN', token: 'token-test' };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AdminPanel], providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AdminPanel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  it('gestisce login, token CSRF e disconnessione', () => {
    http.expectOne('/api/auth/session').flush({ authenticated: false });
    component.loginForm.setValue({ username: 'admin', password: 'password-di-test' });
    component.login();
    http.expectOne('/api/auth/csrf').flush(csrf);
    const login = http.expectOne('/api/auth/login');
    expect(login.request.headers.get('X-CSRF-TOKEN')).toBe('token-test');
    expect(login.request.body).toContain('username=admin');
    login.flush(null);
    http.expectOne('/api/auth/csrf').flush(csrf);
    expect(component.session()).toBe('authenticated');
    expect(component.loginForm.value.password).toBe('');
    component.logout();
    http.expectOne('/api/auth/csrf').flush(csrf);
    const logout = http.expectOne('/api/auth/logout');
    expect(logout.request.headers.get('X-CSRF-TOKEN')).toBe('token-test');
    logout.flush(null);
    http.expectOne('/api/auth/csrf').flush(csrf);
    expect(component.session()).toBe('anonymous');
  });

  it('mostra errore accesso per credenziali errate o rete indisponibile', () => {
    http.expectOne('/api/auth/session').flush({ authenticated: false });
    component.loginForm.setValue({ username: 'admin', password: 'sbagliata' });
    component.login();
    http.expectOne('/api/auth/csrf').flush(csrf);
    http.expectOne('/api/auth/login').flush('', { status: 401, statusText: 'Unauthorized' });
    expect(component.message()).toContain('Credenziali non valide');
    component.login();
    http.expectOne('/api/auth/csrf').flush('', { status: 503, statusText: 'Unavailable' });
    expect(component.message()).toContain('Accesso non disponibile');
  });

  it('valida campi, crea e modifica una ricetta', () => {
    http.expectOne('/api/auth/session').flush({ authenticated: true });
    component.newRecipe();
    component.save();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('[role=alert]').length).toBe(4);
    http.expectNone('/api/auth/csrf');
    component.recipeForm.setValue({ name: 'Zuppa', category: 'Primi', ingredients: 'Acqua', instructions: 'Cuocere' });
    component.save();
    http.expectOne('/api/auth/csrf').flush(csrf);
    const create = http.expectOne('/api/recipes');
    expect(create.request.method).toBe('POST');
    expect(create.request.headers.get('X-CSRF-TOKEN')).toBe('token-test');
    const recipe = { id: 2, name: 'Zuppa', category: 'Primi', ingredients: 'Acqua', instructions: 'Cuocere' };
    create.flush(recipe);
    expect(component.success()).toContain('salvata');
    component.edit(recipe);
    expect(component.recipeForm.value.name).toBe('Zuppa');
    component.recipeForm.controls.name.setValue('Pasta');
    component.save();
    http.expectOne('/api/auth/csrf').flush(csrf);
    const update = http.expectOne('/api/recipes/2');
    expect(update.request.method).toBe('PUT');
    expect(update.request.body.name).toBe('Pasta');
    update.flush({ ...recipe, name: 'Pasta' });
    expect(component.showEditor()).toBe(false);
  });

  it('mantiene i dati dopo errore e distingue sessione scaduta', () => {
    http.expectOne('/api/auth/session').flush({ authenticated: true });
    component.newRecipe();
    component.recipeForm.setValue({ name: 'Zuppa', category: 'Primi', ingredients: 'Acqua', instructions: 'Cuocere' });
    component.save();
    http.expectOne('/api/auth/csrf').flush(csrf);
    http.expectOne('/api/recipes').flush('', { status: 500, statusText: 'Error' });
    expect(component.message()).toContain('Salvataggio non riuscito');
    expect(component.recipeForm.value.name).toBe('Zuppa');
    expect(component.showEditor()).toBe(true);
    component.save();
    http.expectOne('/api/auth/csrf').flush(csrf);
    http.expectOne('/api/recipes').flush('', { status: 401, statusText: 'Unauthorized' });
    expect(component.message()).toContain('Sessione scaduta');
    expect(component.session()).toBe('anonymous');
    expect(component.showLogin()).toBe(true);
    expect(component.recipeForm.value.name).toBe('Zuppa');
  });
});
