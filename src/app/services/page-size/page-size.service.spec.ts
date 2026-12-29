import { TestBed } from '@angular/core/testing';
import { Config } from '../catalogue/catalogue.model';
import { APP_CONFIG } from '../config/config.token';
import { PAGE_SIZE_STORAGE_KEY, PageSizeService } from './page-size.service';

describe('PageSizeService', () => {
  const create = (pageSize?: number): PageSizeService => {
    TestBed.configureTestingModule({ providers: [{ provide: APP_CONFIG, useValue: { pageSize } as Config }] });
    return TestBed.inject(PageSizeService);
  };

  beforeEach(() => localStorage.removeItem(PAGE_SIZE_STORAGE_KEY));
  afterEach(() => localStorage.removeItem(PAGE_SIZE_STORAGE_KEY));

  it('should start with the configured size and offer it among the choices', () => {
    const service = create(8);

    expect(service.size()).toBe(8);
    expect(service.options).toEqual([8, 10, 15, 30, 50, 100]);
  });

  it('should not repeat a configured size that is already a choice', () => {
    expect(create(30).options).toEqual([10, 15, 30, 50, 100]);
  });

  it('should fall back to 10 when the config has no size', () => {
    const service = create();

    expect(service.size()).toBe(10);
    expect(service.options).toEqual([10, 15, 30, 50, 100]);
  });

  it('should save the choice', () => {
    const service = create(8);

    service.setSize(50);

    expect(service.size()).toBe(50);
    expect(localStorage.getItem(PAGE_SIZE_STORAGE_KEY)).toBe('50');
  });

  it('should restore the saved choice', () => {
    localStorage.setItem(PAGE_SIZE_STORAGE_KEY, '30');

    expect(create(8).size()).toBe(30);
  });

  for (const stored of ['', 'abc', '0', '-10', '7', '1000000', 'NaN', '{}']) {
    it(`should ignore the saved value "${stored}"`, () => {
      localStorage.setItem(PAGE_SIZE_STORAGE_KEY, stored);

      expect(create(8).size()).toBe(8);
    });
  }

  it('should still work when the browser blocks localStorage', () => {
    spyOn(Storage.prototype, 'getItem').and.throwError('blocked');
    spyOn(Storage.prototype, 'setItem').and.throwError('blocked');
    const service = create(8);

    service.setSize(15);

    expect(service.size()).toBe(15);
  });
});
