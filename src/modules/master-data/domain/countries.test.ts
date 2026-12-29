import { describe, expect, it } from 'vitest';
import { COUNTRIES, countryName, findCountry, isCountryCode } from './countries';

describe('countries', () => {
  it('lists every ISO country once, Indonesia first', () => {
    expect(COUNTRIES).toHaveLength(249);
    expect(COUNTRIES[0]).toEqual({ code: 'ID', name: 'Indonesia' });
    expect(new Set(COUNTRIES.map((c) => c.name)).size).toBe(249);
  });

  it('finds countries by name or code', () => {
    expect(findCountry(' korea  selatan ')).toBe('KR');
    expect(findCountry('us')).toBe('US');
    expect(findCountry('')).toBeNull();
    expect(countryName('SG')).toBe('Singapura');
    expect(countryName('XX')).toBe('XX');
    expect(isCountryCode('constructor')).toBe(false);
  });
});
