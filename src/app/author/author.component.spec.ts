import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatPaginator } from '@angular/material/paginator';
import { By } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Repository } from 'src/@types';
import { routes } from '../app.routes';
import { SORT_STORAGE_KEY } from '../home/home.component';
import { CatalogueService } from '../services/catalogue/catalogue.service';
import { APP_CONFIG } from '../services/config/config.token';
import { PAGE_SIZE_STORAGE_KEY } from '../services/page-size/page-size.service';

describe('AuthorComponent', () => {
  const repo = (id: number, owner: string, stars: number, extra: Partial<Repository> = {}) =>
    ({
      id,
      name: `mod-${id}`,
      full_name: `${owner}/mod-${id}`,
      owner: { login: owner, avatar_url: `https://example.com/${owner}.png` },
      stargazers_count: stars,
      created_at: `202${id}-01-01T00:00:00Z`,
      ...extra,
    }) as Repository;

  const SHARED = repo(2, 'Helias', 20);
  const MODULES = [repo(1, 'Helias', 10), SHARED, repo(3, 'someone', 99)];
  const TOOLS = [SHARED, repo(4, 'Helias', 30)];

  let modules: WritableSignal<Repository[] | undefined>;
  let tools: WritableSignal<Repository[] | undefined>;
  let failedTabs: WritableSignal<string[]>;
  let harness: RouterTestingHarness;

  const settle = async () => {
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
  };
  const open = async (url: string) => {
    harness = await RouterTestingHarness.create(url);
    await settle();
  };
  const element = () => harness.routeNativeElement as HTMLElement;
  const rows = () => Array.from(element().querySelectorAll('.repo-row-name')).map((row) => row.textContent?.trim());
  const title = () => element().querySelector('h1')?.textContent;
  const path = () => TestBed.inject(Location).path();
  const paginator = () => harness.fixture.debugElement.query(By.directive(MatPaginator));
  const goToPage = async (pageIndex: number, pageSize = 2) => {
    paginator().triggerEventHandler('page', { pageIndex, pageSize });
    await settle();
  };

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.removeItem(PAGE_SIZE_STORAGE_KEY);
    modules = signal<Repository[] | undefined>(MODULES);
    tools = signal<Repository[] | undefined>(TOOLS);
    failedTabs = signal<string[]>([]);
    const items: Record<string, unknown> = { Modules: modules, Tools: tools };
    const config = { pageSize: 2, tabs: { Modules: { path: '/module' }, Tools: { path: '/tools' } } };
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideLocationMocks(),
        { provide: APP_CONFIG, useValue: config },
        { provide: CatalogueService, useValue: { config, failedTabs, tabItems: (label: string) => items[label] } },
      ],
    });
  });
  afterEach(() => {
    sessionStorage.clear();
    localStorage.removeItem(PAGE_SIZE_STORAGE_KEY);
  });

  it('should show the author and the repositories of every tab once', async () => {
    await open('/catalogue.html?author=Helias');

    expect(title()).toBe('Helias');
    expect(window.parent.document.title).toBe('Helias');
    expect(element().querySelector('.author-avatar')?.getAttribute('src')).toBe('https://example.com/Helias.png');
    expect(element().querySelector('.author-hero a')?.getAttribute('href')).toBe('https://github.com/Helias');
    expect(element().querySelector('.results-count')?.textContent).toBe('3 repositories');
    expect(rows()).toEqual(['mod-4', 'mod-2']);
  });

  it('should ignore the case of the name and show it as GitHub spells it', async () => {
    await open('/catalogue.html?author=hELIAS');

    expect(title()).toBe('Helias');
    expect(rows()).toEqual(['mod-4', 'mod-2']);
  });

  it('should find the author by the full name when the owner is missing', async () => {
    modules.set([repo(1, 'Helias', 10, { owner: undefined })]);
    tools.set([]);
    await open('/catalogue.html?author=helias');

    expect(title()).toBe('Helias');
    expect(element().querySelector('.author-avatar')).toBeNull();
    expect(rows()).toEqual(['mod-1']);
  });

  it('should explain when the author has no repositories', async () => {
    await open('/catalogue.html?author=nobody');

    expect(element().querySelector('.empty-state p')?.textContent).toContain('“nobody”');
    expect(element().querySelector('.author-hero')).toBeNull();
  });

  it('should wait for every tab before reporting an unknown author', async () => {
    tools.set(undefined);
    await open('/catalogue.html?author=nobody');
    expect(element().querySelector('.skeleton-list')).not.toBeNull();
    expect(element().querySelector('.empty-state')).toBeNull();

    tools.set([]);
    await settle();
    expect(element().querySelector('.skeleton-list')).toBeNull();
    expect(element().querySelector('.empty-state')).not.toBeNull();
  });

  it('should say so when a tab could not be loaded', async () => {
    tools.set(undefined);
    failedTabs.set(['Tools']);
    await open('/catalogue.html?author=nobody');
    expect(element().querySelector('.load-error')).not.toBeNull();
    expect(element().querySelector('.skeleton-list, .empty-state')).toBeNull();

    await harness.navigateByUrl('/catalogue.html?author=Helias');
    await settle();
    expect(rows()).toEqual(['mod-2', 'mod-1']);
    expect(element().querySelector('.results-count')?.textContent).toBe('2 repositories');
  });

  it('should keep the page in the URL', async () => {
    await open('/catalogue.html?author=Helias');

    await goToPage(1);
    expect(rows()).toEqual(['mod-1']);
    expect(path()).toBe('/catalogue.html?author=Helias&page=2');

    await goToPage(0);
    expect(path()).toBe('/catalogue.html?author=Helias');
  });

  it('should open the page named in the URL', async () => {
    await open('/catalogue.html?author=Helias&page=2');

    expect(rows()).toEqual(['mod-1']);
  });

  [
    { page: '99', want: ['mod-1'] },
    { page: '-1', want: ['mod-4', 'mod-2'] },
    { page: 'abc', want: ['mod-4', 'mod-2'] },
  ].forEach(({ page, want }) => {
    it(`should show a page that exists for page=${page}`, async () => {
      await open(`/catalogue.html?author=Helias&page=${page}`);

      expect(rows()).toEqual(want);
    });
  });

  it('should apply and remember the chosen page size, and keep the select to change it back', async () => {
    await open('/catalogue.html?author=Helias&page=2');

    await goToPage(0, 10);

    expect(rows()).toEqual(['mod-4', 'mod-2', 'mod-1']);
    expect(path()).toBe('/catalogue.html?author=Helias');
    expect(localStorage.getItem(PAGE_SIZE_STORAGE_KEY)).toBe('10');
    expect(paginator().componentInstance.pageSizeOptions).toEqual([2, 10, 15, 30, 50, 100]);
  });

  it('should show the last page when the remembered page size moves the page in the URL past the end', async () => {
    localStorage.setItem(PAGE_SIZE_STORAGE_KEY, '10');
    await open('/catalogue.html?author=Helias&page=2');

    expect(rows()).toEqual(['mod-4', 'mod-2', 'mod-1']);
    expect(paginator().componentInstance.pageIndex).toBe(0);
  });

  it('should not offer page sizes when every one shows all repositories', async () => {
    await open('/catalogue.html?author=someone');

    expect(rows()).toEqual(['mod-3']);
    expect(paginator()).toBeNull();
  });

  it('should save the sort and return to the first page', async () => {
    await open('/catalogue.html?author=Helias&page=2');

    const select = element().querySelector('#sort') as HTMLSelectElement;
    select.value = 'created';
    select.dispatchEvent(new Event('change'));
    await settle();

    expect(rows()).toEqual(['mod-4', 'mod-2']);
    expect(path()).toBe('/catalogue.html?author=Helias');
    expect(sessionStorage.getItem(SORT_STORAGE_KEY)).toBe('created');
  });

  it('should follow the URL to another author', async () => {
    await open('/catalogue.html?author=Helias&page=2');

    await harness.navigateByUrl('/catalogue.html?author=someone');
    await settle();

    expect(title()).toBe('someone');
    expect(rows()).toEqual(['mod-3']);
  });

  ['/catalogue.html', '/catalogue.html?author='].forEach((url) => {
    it(`should keep the full catalogue on ${url}`, async () => {
      await open(url);

      expect(element().querySelector('app-author, .author-hero')).toBeNull();
      expect(element().querySelector('mat-tab-group')).not.toBeNull();
    });
  });
});
