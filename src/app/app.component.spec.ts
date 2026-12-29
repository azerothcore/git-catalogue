import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { HomeComponent } from './home/home.component';

describe('AppComponent', () => {
  it('should render the catalogue and register its custom element', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-catalogue')).not.toBeNull();
    expect(customElements.get('catalogue-element')).toBeDefined();
  });

  it('should fall back to the catalogue home for pages without their own route', () => {
    const fallback = routes[routes.length - 1];

    expect(fallback.path).toBe('**');
    expect(fallback.component).toBe(HomeComponent);
  });
});
