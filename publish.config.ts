import type { DayNumber } from './src/domain/types';

export interface PublishConfig {
  timezone: 'America/Argentina/Buenos_Aires';
  year: 2026;
  month: 12;
  /**
   * Explicit, auditable list of days whose content/resources may be included in the public build.
   * Publish != unlock: a day can be published here before its BA calendar date arrives.
   */
  publishedDays: DayNumber[];
}

export const publishConfig: PublishConfig = {
  timezone: 'America/Argentina/Buenos_Aires',
  year: 2026,
  month: 12,
  publishedDays: [1, 2, 3],
};
