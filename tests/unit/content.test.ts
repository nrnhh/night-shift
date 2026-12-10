import { describe, expect, it } from 'vitest';
import az from '../../src/content/az.json';
import en from '../../src/content/en.json';

function collectKeys(obj: unknown, prefix = ''): string[] {
  if (Array.isArray(obj)) {
    return obj.flatMap((item, idx) => collectKeys(item, `${prefix}[${idx}]`));
  }
  if (obj && typeof obj === 'object') {
    return Object.keys(obj as Record<string, unknown>)
      .sort()
      .flatMap((k) => collectKeys((obj as Record<string, unknown>)[k], prefix ? `${prefix}.${k}` : k));
  }
  return [prefix];
}

function collectEmptyLeaves(obj: unknown, prefix = '', allowedEmpty = new Set<string>()): string[] {
  if (Array.isArray(obj)) {
    return obj.flatMap((item, idx) => collectEmptyLeaves(item, `${prefix}[${idx}]`, allowedEmpty));
  }
  if (obj && typeof obj === 'object') {
    return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) =>
      collectEmptyLeaves(v, prefix ? `${prefix}.${k}` : k, allowedEmpty),
    );
  }
  if (typeof obj === 'string' && obj.trim() === '' && !allowedEmpty.has(prefix)) {
    return [prefix];
  }
  return [];
}

describe('content parity', () => {
  it('en.json and az.json have identical key sets', () => {
    expect(collectKeys(az)).toEqual(collectKeys(en));
  });

  it('has no empty strings except optional contact.email', () => {
    const allowed = new Set(['contact.email']);
    expect(collectEmptyLeaves(en, '', allowed)).toEqual([]);
    expect(collectEmptyLeaves(az, '', allowed)).toEqual([]);
  });
});
