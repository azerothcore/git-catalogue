import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TimeAgoPipe } from './time-ago.pipe';

@Component({ template: '{{ date() | timeAgo }}', imports: [TimeAgoPipe], changeDetection: ChangeDetectionStrategy.OnPush })
class HostComponent {
  readonly date = input<string | null>();
}

describe('TimeAgoPipe', () => {
  const NOW = Date.parse('2026-06-15T12:00:00Z');
  const SECOND = 1000;
  const MINUTE = 60 * SECOND;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;

  let fixture: ComponentFixture<HostComponent>;

  const render = (date?: string | null): string => {
    fixture.componentRef.setInput('date', date);
    fixture.detectChanges();
    return fixture.nativeElement.textContent;
  };

  const create = () => {
    fixture = TestBed.createComponent(HostComponent);
  };

  beforeEach(() => {
    spyOn(Date, 'now').and.returnValue(NOW);
  });

  [
    { age: 0, text: 'a few seconds ago' },
    { age: 44 * SECOND, text: 'a few seconds ago' },
    { age: 45 * SECOND, text: 'a minute ago' },
    { age: 89 * SECOND, text: 'a minute ago' },
    { age: 90 * SECOND, text: '2 minutes ago' },
    { age: 44 * MINUTE, text: '44 minutes ago' },
    { age: 45 * MINUTE, text: 'an hour ago' },
    { age: 90 * MINUTE, text: '2 hours ago' },
    { age: 21 * HOUR, text: '21 hours ago' },
    { age: 22 * HOUR, text: 'a day ago' },
    { age: 36 * HOUR, text: '2 days ago' },
    { age: 25 * DAY, text: '25 days ago' },
    { age: 26 * DAY, text: 'a month ago' },
    { age: 46 * DAY, text: '2 months ago' },
    { age: 304 * DAY, text: '10 months ago' },
    { age: 317 * DAY, text: '10 months ago' },
    { age: 320 * DAY, text: 'a year ago' },
    { age: 548 * DAY, text: '2 years ago' },
    { age: 3653 * DAY, text: '10 years ago' },
    { age: -10 * SECOND, text: 'in a few seconds' },
    { age: -3 * HOUR, text: 'in 3 hours' },
    { age: -365 * DAY, text: 'in a year' },
  ].forEach(({ age, text }) => {
    const date = new Date(NOW - age).toISOString();

    it(`should show "${text}" for ${date}`, () => {
      create();

      expect(render(date)).toBe(text);
    });
  });

  [undefined, null, '', 'not a date'].forEach((date) => {
    it(`should show nothing for ${JSON.stringify(date)}`, () => {
      create();

      expect(render(date)).toBe('');
    });
  });

  it('should follow the date and the time that passes', fakeAsync(() => {
    create();
    const ago = (age: number) => new Date(Date.now() - age).toISOString();
    expect(render(ago(2 * HOUR))).toBe('2 hours ago');
    expect(render(ago(30 * SECOND))).toBe('a few seconds ago');

    tick(MINUTE);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('2 minutes ago');

    // fakeAsync fails when the timer of the pipe outlives the page
    fixture.destroy();
  }));
});
