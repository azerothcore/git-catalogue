import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faStar } from '@fortawesome/free-solid-svg-icons';
import { Repository } from 'src/@types';
import { TimeAgoPipe } from '../pipes/time-ago.pipe';
import { AUTHOR_PATH, repoAuthor } from '../services/catalogue/author';
import { CatalogueService } from '../services/catalogue/catalogue.service';
import { fallbackIconUrl, repoIconUrl } from '../services/catalogue/repo-icon';
import { repoDetailsLink } from '../services/catalogue/repo-url';

const MAX_VISIBLE_TOPICS = 4;

@Component({
  selector: 'app-repo',
  templateUrl: './repo.component.html',
  styleUrl: './repo.component.scss',
  imports: [FaIconComponent, RouterLink, TimeAgoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RepoComponent {
  readonly repo = input.required<Repository>();
  readonly starDelay = input(0);
  readonly linkAuthor = input(true);

  protected readonly faStar = faStar;
  protected readonly fallbackIcon = fallbackIconUrl(inject(CatalogueService).config);
  protected readonly repoDetailsLink = repoDetailsLink;
  protected readonly authorPath = AUTHOR_PATH;

  protected readonly icon = linkedSignal(() => repoIconUrl(this.repo().full_name));
  protected readonly author = computed(() => repoAuthor(this.repo()));
  protected readonly visibleTopics = computed(() => (this.repo().topics ?? []).slice(0, MAX_VISIBLE_TOPICS));
  protected readonly isPopular = computed(() => this.repo().stargazers_count > 300);
  protected readonly starList = computed(() => {
    const count = this.isPopular() ? 3 : this.repo().stargazers_count > 100 ? 2 : 1;
    return Array.from({ length: count }, (_, index) => index);
  });
}
