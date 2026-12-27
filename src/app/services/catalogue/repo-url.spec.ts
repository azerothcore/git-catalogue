import { legacyHashTarget, repoDetailsLink, repoDetailsPath } from './repo-url';

describe('repoDetailsPath', () => {
  it('should build an ID-only path', () => {
    expect(repoDetailsPath(7)).toBe('/catalogue/details/7');
  });

  it('should append the repository name', () => {
    expect(repoDetailsPath(646926161, 'mod-playerbots')).toBe('/catalogue/details/646926161/mod-playerbots');
  });

  it('should encode the repository name as a URL segment', () => {
    expect(repoDetailsPath(7, 'mod example/v2?#')).toBe('/catalogue/details/7/mod%20example%2Fv2%3F%23');
  });
});

describe('repoDetailsLink', () => {
  it('should return the canonical router link commands', () => {
    expect(repoDetailsLink({ id: 7, name: 'mod-example' })).toEqual(['/catalogue/details', 7, 'mod-example']);
  });
});

describe('legacyHashTarget', () => {
  [
    { hash: '#/details/7', want: '/catalogue/details/7' },
    { hash: '#/details/7/mod-example', want: '/catalogue/details/7' },
    { hash: '#/details/7/any/other/name', want: '/catalogue/details/7' },
    { hash: '#/details/7?query', want: '/catalogue/details/7' },
    { hash: '#/', want: '/catalogue.html' },
    { hash: '#/home', want: '/catalogue.html' },
    { hash: '#/home?query', want: '/catalogue.html' },
    { hash: '#/tab/module', want: '/tab/module' },
    { hash: '#/tab/module?query', want: '/tab/module' },
    { hash: '#/how-to', want: '/how-to' },
    { hash: '#/how-to?query', want: '/how-to' },
  ].forEach(({ hash, want }) => {
    it(`should rewrite ${hash} to ${want}`, () => {
      expect(legacyHashTarget(hash)).toBe(want);
    });
  });

  ['', '#', '#/unknown', '#/details/abc', '#/tab/'].forEach((hash) => {
    it(`should leave ${JSON.stringify(hash)} alone`, () => {
      expect(legacyHashTarget(hash)).toBeNull();
    });
  });
});
