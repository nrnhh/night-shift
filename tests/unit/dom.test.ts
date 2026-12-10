import { describe, expect, it } from 'vitest';
import { esc, seededRandom } from '../../src/dom';

describe('dom helpers', () => {
  it('escapes HTML special characters', () => {
    expect(esc('<script>"a" & \'b\'</script>')).toBe('&lt;script&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/script&gt;');
  });

  it('seededRandom is deterministic for the same seed', () => {
    const a = seededRandom(42);
    const b = seededRandom(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});
