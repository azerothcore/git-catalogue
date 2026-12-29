import { Config } from './catalogue.model';

const DEFAULT_ICON_URL = 'https://avatars0.githubusercontent.com/u/20147732?v=4';

export function repoIconUrl(fullName: string): string {
  return `https://raw.githubusercontent.com/${fullName}/master/icon.png`;
}

export function fallbackIconUrl({ defaultIconUrl }: Config): string {
  return defaultIconUrl || DEFAULT_ICON_URL;
}
