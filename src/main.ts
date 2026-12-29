import { enableProdMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';
import { legacyHashTarget } from './app/services/catalogue/repo-url';
import { environment } from './environments/environment';

if (environment.production) {
  enableProdMode();
}

const legacyTarget = legacyHashTarget(window.location.hash);
if (legacyTarget) {
  history.replaceState(null, '', legacyTarget);
}

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));
