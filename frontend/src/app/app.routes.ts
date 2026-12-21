import { Routes } from '@angular/router';
import { RecipeList } from './recipe-list';
import { RecipeDetail } from './recipe-detail';

export const routes: Routes = [
  { path: '', component: RecipeList, title: 'Il ricettario' },
  { path: 'ricette/:id', component: RecipeDetail, title: 'Ricetta | Il ricettario' },
];
