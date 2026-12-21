import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Recipe } from './recipe-api';

const recipe: Recipe = { id: 7, name: 'Zuppa', category: 'Primi', ingredients: 'Acqua\nFagioli', instructions: 'Cuocere\nServire' };

describe('Navigazione pubblica', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('mostra indice, elenco e collegamento al dettaglio', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/');
    http.expectOne('/api/recipes').flush([recipe]);
    http.expectOne('/api/auth/session').flush({ authenticated: false });
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Zuppa');
    expect(harness.routeNativeElement?.querySelector('a')?.getAttribute('href')).toBe('/ricette/7');
    expect(harness.routeNativeElement?.textContent).toContain('1 ricetta');
  });

  it('distingue raccolta vuota e errore', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/');
    http.expectOne('/api/recipes').flush([]);
    http.expectOne('/api/auth/session').flush({ authenticated: false });
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('raccolta è ancora vuota');
    await harness.navigateByUrl('/ricette/7');
    http.expectOne('/api/recipes/7').flush('Errore', { status: 500, statusText: 'Error' });
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[role=alert]')?.textContent).toContain('Non è stato possibile');
    expect(harness.routeNativeElement?.textContent).not.toContain('non esiste');
  });

  it('mostra i quattro campi e il ritorno dal dettaglio aperto direttamente', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/ricette/7');
    http.expectOne('/api/recipes/7').flush(recipe);
    harness.detectChanges();
    const view = harness.routeNativeElement!;
    for (const text of ['Zuppa', 'Primi', 'Acqua', 'Fagioli', 'Cuocere', 'Servire']) {
      expect(view.textContent).toContain(text);
    }
    expect(view.querySelector('a')?.getAttribute('href')).toBe('/');
    expect(view.querySelectorAll('.detail-body section')).toHaveLength(2);
  });

  it('distingue ricetta inesistente da indisponibilità e mostra errore indice', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/ricette/999');
    http.expectOne('/api/recipes/999').flush('', { status: 404, statusText: 'Not Found' });
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[role=alert]')?.textContent).toContain('non esiste');
    await harness.navigateByUrl('/');
    http.expectOne('/api/recipes').flush('', { status: 503, statusText: 'Unavailable' });
    http.expectOne('/api/auth/session').flush({ authenticated: false });
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[role=alert]')?.textContent).toContain('Non è stato possibile');
    expect(harness.routeNativeElement?.textContent).not.toContain('raccolta è ancora vuota');
  });
});
