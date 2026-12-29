import { DestroyRef, inject, NgZone, Pipe, PipeTransform, signal } from '@angular/core';
import { addMonths, differenceInMonths } from 'date-fns';
import { daysInYear, millisecondsInDay, millisecondsInHour, millisecondsInMinute, millisecondsInSecond } from 'date-fns/constants';

const REFRESH_INTERVAL = 30 * millisecondsInSecond;
const MILLISECONDS_IN_MONTH = (daysInYear / 12) * millisecondsInDay;

/** Full calendar months plus the started one as a fraction, which `differenceInMonths` leaves out */
function monthsBetween(start: number, end: number): number {
  const months = differenceInMonths(end, start);
  return months + (end - addMonths(start, months).getTime()) / MILLISECONDS_IN_MONTH;
}

/** The first unit whose rounded count stays below its limit is shown, so 45 minutes already read as "an hour" */
const UNITS = [
  { name: 'minute', one: 'a minute', limit: 45, count: (start: number, end: number) => (end - start) / millisecondsInMinute },
  { name: 'hour', one: 'an hour', limit: 22, count: (start: number, end: number) => (end - start) / millisecondsInHour },
  { name: 'day', one: 'a day', limit: 26, count: (start: number, end: number) => (end - start) / millisecondsInDay },
  { name: 'month', one: 'a month', limit: 11, count: monthsBetween },
  { name: 'year', one: 'a year', limit: Infinity, count: (start: number, end: number) => monthsBetween(start, end) / 12 },
];

function distanceInWords(start: number, end: number): string {
  if (Math.round((end - start) / millisecondsInSecond) >= 45) {
    for (const { name, one, limit, count } of UNITS) {
      const units = Math.round(count(start, end));
      if (units < limit) {
        return units === 1 ? one : `${units} ${name}s`;
      }
    }
  }
  return 'a few seconds';
}

/** Shows how long ago a date was, like "3 months ago", and keeps the text up to date while it is on the page */
@Pipe({ name: 'timeAgo', pure: false })
export class TimeAgoPipe implements PipeTransform {
  private readonly now = signal(Date.now());

  constructor() {
    const timer = inject(NgZone).runOutsideAngular(() => setInterval(() => this.now.set(Date.now()), REFRESH_INTERVAL));
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  transform(value: string | null | undefined): string {
    const time = Date.parse(value ?? '');
    if (isNaN(time)) {
      return '';
    }

    const now = this.now();
    return time > now ? `in ${distanceInWords(now, time)}` : `${distanceInWords(time, now)} ago`;
  }
}
