import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

export interface Recipe {
  id: number;
  name: string;
  category: string;
  ingredients: string;
  instructions: string;
}
export type RecipeInput = Omit<Recipe, 'id'>;
interface CsrfToken { headerName: string; token: string; }

@Injectable({ providedIn: 'root' })
export class RecipeApi {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<Recipe[]>('/api/recipes');
  }

  get(id: string) {
    return this.http.get<Recipe>(`/api/recipes/${encodeURIComponent(id)}`);
  }

  session() { return this.http.get<{ authenticated: boolean }>('/api/auth/session'); }
  csrf() { return this.http.get<CsrfToken>('/api/auth/csrf'); }
  login(username: string, password: string, csrf: CsrfToken) {
    const body = new URLSearchParams({ username, password }).toString();
    return this.http.post('/api/auth/login', body, {
      headers: { [csrf.headerName]: csrf.token, 'Content-Type': 'application/x-www-form-urlencoded' },
      responseType: 'text',
    });
  }
  logout(csrf: CsrfToken) {
    return this.http.post('/api/auth/logout', null, { headers: { [csrf.headerName]: csrf.token }, responseType: 'text' });
  }
  save(input: RecipeInput, id: number | null, csrf: CsrfToken) {
    const options = { headers: { [csrf.headerName]: csrf.token } };
    return id === null
      ? this.http.post<Recipe>('/api/recipes', input, options)
      : this.http.put<Recipe>(`/api/recipes/${id}`, input, options);
  }
}
