import { DestroyRef, inject, NgZone, Pipe, PipeTransform, signal } from '@angular/core';
import { FormatDistanceFn, formatDistanceStrict, FormatDistanceStrictUnit } from 'date-fns';
import { millisecondsInDay, millisecondsInHour, millisecondsInMinute, millisecondsInSecond } from 'date-fns/constants';

const REFRESH_INTERVAL = 30 * millisecondsInSecond;

/** Each unit is used below its limit, so that 45 minutes already read as "an hour" and 26 days as "a month" */
const UNIT_LIMITS: [FormatDistanceStrictUnit, number][] = [
  ['second', 44.5 * millisecondsInSecond],
  ['minute', 44.5 * millisecondsInMinute],
  ['hour', 21.5 * millisecondsInHour],
  ['day', 25.5 * millisecondsInDay],
  ['month', 319.5 * millisecondsInDay],
];

const SINGULARS: Record<string, string> = {
  xMinutes: 'a minute',
  xHours: 'an hour',
  xDays: 'a day',
  xMonths: 'a month',
  xYears: 'a year',
};

/** Says "an hour" and "a few seconds" where the default locale of date-fns says "1 hour" and "12 seconds" */
const formatDistance: FormatDistanceFn = (token, count, options) => {
  const plural = `${count} ${token.slice(1).toLowerCase()}`;
  const distance = token === 'xSeconds' ? 'a few seconds' : count === 1 ? SINGULARS[token] : plural;
  return options?.comparison === 1 ? `in ${distance}` : `${distance} ago`;
};

/** Shows how long ago a date was, like "3 months ago", and keeps the text up to date while it is on the page */
@Pipe({ name: 'timeAgo', pure: false })
export class TimeAgoPipe implements PipeTransform {
  private readonly now = signal(Date.now());

  constructor() {
    const timer = inject(NgZone).runOutsideAngular(() => setInterval(() => this.now.set(Date.now()), REFRESH_INTERVAL));
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  transform(value: string | null | undefined): string {
    const date = new Date(value ?? NaN);
    const age = Math.abs(this.now() - date.getTime());
    if (isNaN(age)) {
      return '';
    }

    const unit = UNIT_LIMITS.find(([, limit]) => age < limit)?.[0] ?? 'year';
    return formatDistanceStrict(date, this.now(), { unit, locale: { formatDistance } });
  }
}
