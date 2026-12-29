import { Routes } from '@angular/router';
import { AuthorComponent } from './author/author.component';
import { HomeComponent } from './home/home.component';
import { HowtoComponent } from './howto/howto.component';
import { RepoDetailsComponent } from './repo-details/repo-details.component';
import { hasAuthorParam } from './services/catalogue/author';
import { repoDetailsResolver } from './services/resolvers/repo-details.resolver';

// keep routes eager: update-catalogue.yml in azerothcore.github.io only publishes main, runtime, polyfills and scripts, so a lazy chunk would 404
export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'home', component: HomeComponent },
  { path: 'tab/:tab', component: HomeComponent },
  { path: 'catalogue.html', component: AuthorComponent, canMatch: [hasAuthorParam] },
  { path: 'catalogue.html', component: HomeComponent },
  {
    path: 'catalogue/details/:id',
    component: RepoDetailsComponent,
    resolve: { data: repoDetailsResolver },
    runGuardsAndResolvers: 'paramsChange',
  },
  {
    path: 'catalogue/details/:id/:name',
    component: RepoDetailsComponent,
    resolve: { data: repoDetailsResolver },
    runGuardsAndResolvers: 'paramsChange',
  },
  { path: 'how-to', component: HowtoComponent },
  { path: '**', component: HomeComponent },
];
