import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { Repository } from 'src/@types';

export const AUTHOR_PATH = '/catalogue.html';
export const AUTHOR_PARAM = 'author';

/** Login of the owner. The pre-generated file doesn't always carry the owner. */
export function repoAuthor(repo: Pick<Repository, 'full_name'> & Partial<Pick<Repository, 'owner'>>): string {
  return repo.owner?.login || (repo.full_name?.includes('/') ? repo.full_name.split('/')[0] : '');
}

// a query parameter, because static hosting such as GitHub Pages has no page to serve for /author/<login> on a reload
export const hasAuthorParam: CanMatchFn = () => !!inject(Router).currentNavigation()?.extractedUrl.queryParamMap.get(AUTHOR_PARAM);
