import { Repository } from 'src/@types';

export const DETAILS_PATH_PREFIX = '/catalogue/details';

export function repoDetailsPath(id: number, name?: string): string {
  const base = `${DETAILS_PATH_PREFIX}/${id}`;
  return name ? `${base}/${encodeURIComponent(name)}` : base;
}

export function repoDetailsLink(repo: Pick<Repository, 'id' | 'name'>): (string | number)[] {
  return [DETAILS_PATH_PREFIX, repo.id, repo.name];
}

const DETAILS_HASH = /^#\/details\/(\d+)(?:\/.*)?$/;
const TAB_HASH = /^#\/tab\/([^/?#]+)$/;

export function legacyHashTarget(hash: string): string | null {
  const hashPath = hash.split('?')[0];

  const details = DETAILS_HASH.exec(hashPath);
  if (details) {
    return repoDetailsPath(parseInt(details[1], 10));
  }

  if (hashPath === '#/' || hashPath === '#/home') {
    return '/catalogue.html';
  }

  const tab = TAB_HASH.exec(hashPath);
  if (tab) {
    return `/tab/${tab[1]}`;
  }

  if (hashPath === '#/how-to') {
    return '/how-to';
  }

  return null;
}
