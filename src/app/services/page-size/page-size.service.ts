import { inject, Injectable, signal } from '@angular/core';
import { APP_CONFIG } from '../config/config.token';
import { readLocalItem, writeLocalItem } from '../storage/local-storage';

export const PAGE_SIZE_STORAGE_KEY = 'azerothcore.catalogue.pageSize';

const PAGE_SIZES = [10, 15, 30, 50, 100];

/** How many repositories a page shows: the visitor's choice, or the config's `pageSize` until they make one. */
@Injectable({ providedIn: 'root' })
export class PageSizeService {
  private readonly defaultSize = inject(APP_CONFIG).pageSize || PAGE_SIZES[0];

  readonly options = [...new Set([this.defaultSize, ...PAGE_SIZES])].sort((a, b) => a - b);

  private readonly currentSize = signal(this.readSize());
  readonly size = this.currentSize.asReadonly();

  setSize(size: number): void {
    if (size !== this.currentSize()) {
      this.currentSize.set(size);
      writeLocalItem(PAGE_SIZE_STORAGE_KEY, String(size));
    }
  }

  private readSize(): number {
    const stored = Number(readLocalItem(PAGE_SIZE_STORAGE_KEY));
    return this.options.includes(stored) ? stored : this.defaultSize;
  }
}
