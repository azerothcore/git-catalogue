import { Location, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Router, RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import { faCaretLeft, faSearch, faSortAmountDown } from '@fortawesome/free-solid-svg-icons';
import { Repository } from 'src/@types';
import { resultsLabel, SORT_OPTIONS, sortRepositories } from '../home/catalogue-filter';
import { LAST_STAGGERED_ROW, readSort, SORT_STORAGE_KEY } from '../home/home.component';
import { RepoComponent } from '../repo/repo.component';
import { AUTHOR_PATH, repoAuthor } from '../services/catalogue/author';
import { CatalogueService } from '../services/catalogue/catalogue.service';
import { PageSizeService } from '../services/page-size/page-size.service';
import { readReturnUrl, writeSessionItem } from '../services/storage/session-storage';

@Component({
  selector: 'app-author',
  templateUrl: './author.component.html',
  // the list looks the same as the one of the home page
  styleUrls: ['../home/home.component.scss', './author.component.scss'],
  imports: [FaIconComponent, FormsModule, MatPaginator, NgTemplateOutlet, RepoComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthorComponent {
  private readonly catalogueService = inject(CatalogueService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  /** `author` query parameter, an array when the URL repeats it */
  readonly author = input.required({ transform: String });
  /** `page` query parameter, counted from 1 */
  readonly page = input<string>();

  protected readonly faCaretLeft = faCaretLeft;
  protected readonly faGithub = faGithub;
  protected readonly faSearch = faSearch;
  protected readonly faSortAmountDown = faSortAmountDown;
  protected readonly sortOptions = SORT_OPTIONS;
  protected readonly skeletonRows = [0, 1, 2, 3, 4, 5];
  protected readonly pageSize = inject(PageSizeService);
  protected readonly pageSizeSelectConfig = { panelClass: 'page-size-panel' };
  protected readonly returnUrl = readReturnUrl();

  protected readonly sort = signal(readSort());

  private readonly tabs = Object.keys(this.catalogueService.config.tabs).map((label) => this.catalogueService.tabItems(label));

  protected readonly failedTabs = this.catalogueService.failedTabs;
  protected readonly loading = computed(() => this.tabs.filter((items) => !items()).length > this.failedTabs().length);
  protected readonly repos = computed(() => {
    const login = this.author().toLowerCase();
    const byId = new Map<number, Repository>();
    // a repository can be in more than one tab
    for (const repo of this.tabs.flatMap((items) => items() ?? [])) {
      if (repoAuthor(repo).toLowerCase() === login) {
        byId.set(repo.id, repo);
      }
    }
    return [...byId.values()];
  });

  /** Spelled as on GitHub once a repository is found */
  protected readonly login = computed(() => (this.repos().length ? repoAuthor(this.repos()[0]) : this.author()));
  protected readonly avatarUrl = computed(() => this.repos().find((repo) => repo.owner?.avatar_url)?.owner.avatar_url);
  protected readonly resultsLabel = computed(() => resultsLabel(this.repos().length, ''));

  private readonly requestedPage = linkedSignal(() => Math.max((parseInt(this.page() ?? '', 10) || 1) - 1, 0));
  protected readonly pageIndex = computed(() =>
    Math.min(this.requestedPage(), Math.max(Math.ceil(this.repos().length / this.pageSize.size()) - 1, 0)),
  );
  private readonly sorted = computed(() => sortRepositories(this.repos(), this.sort()));
  protected readonly pageItems = computed(() =>
    this.sorted().slice(this.pageSize.size() * this.pageIndex(), this.pageSize.size() * (this.pageIndex() + 1)),
  );

  constructor() {
    effect(() => {
      window.parent.document.title = this.login();
    });
    effect(() => writeSessionItem(SORT_STORAGE_KEY, this.sort()));
  }

  protected onPageChange({ pageIndex, pageSize }: PageEvent): void {
    this.pageSize.setSize(pageSize);
    this.goToPage(pageIndex);
  }

  protected staggeredRow(index: number): number {
    return Math.min(index, LAST_STAGGERED_ROW);
  }

  protected goToPage(pageIndex: number): void {
    this.requestedPage.set(pageIndex);
    // in the URL, so a reload and the back button return to the same page
    const queryParams = { author: this.author(), page: pageIndex ? pageIndex + 1 : null };
    this.location.replaceState(this.router.createUrlTree([AUTHOR_PATH], { queryParams }).toString());
  }
}
