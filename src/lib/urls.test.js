import { describe, expect, it } from 'vitest';
import {
  findUrlErrors,
  isValidWebUrl,
  parseUrlLines,
  processUrlInput,
  urlsToRegex,
} from './urls.js';

describe('parseUrlLines', () => {
  it('returns an empty array for empty or whitespace-only input', () => {
    expect(parseUrlLines('')).toEqual([]);
    expect(parseUrlLines('   \n  \r\n  ')).toEqual([]);
    expect(parseUrlLines(null)).toEqual([]);
  });

  it('splits on LF and CRLF, trims lines, and drops blank lines', () => {
    const input =
      '  https://example.com/a/  \r\n\r\nhttps://example.com/b/\n  \n';
    expect(parseUrlLines(input)).toEqual([
      'https://example.com/a/',
      'https://example.com/b/',
    ]);
  });
});

describe('isValidWebUrl', () => {
  it('accepts valid http and https URLs', () => {
    expect(isValidWebUrl('https://example.com/')).toBe(true);
    expect(isValidWebUrl('http://localhost:3000/foo/bar/')).toBe(true);
    expect(isValidWebUrl('https://sub.example.com/path/?a=1&b=2')).toBe(true);
  });

  it('rejects non-web protocols, missing protocols, whitespace, and malformed values', () => {
    expect(isValidWebUrl('')).toBe(false);
    expect(isValidWebUrl('example.com/')).toBe(false);
    expect(isValidWebUrl('ftp://example.com/')).toBe(false);
    expect(isValidWebUrl('mailto:user@example.com')).toBe(false);
    expect(isValidWebUrl('javascript:alert(1)')).toBe(false);
    expect(isValidWebUrl('https://example.com/foo bar/')).toBe(false);
    expect(isValidWebUrl('not a url')).toBe(false);
  });
});

describe('findUrlErrors', () => {
  it('returns no errors for valid trailing-slash web URLs', () => {
    expect(
      findUrlErrors(['https://example.com/', 'https://example.com/docs/']),
    ).toEqual([]);
  });

  it('reports invalid web URIs and missing trailing slashes in order', () => {
    const urls = [
      'https://example.com/ok/',
      'https://example.com/no-slash',
      'not-a-url',
    ];

    expect(findUrlErrors(urls)).toEqual([
      {
        url: 'https://example.com/no-slash',
        message: 'does not end in a slash',
      },
      { url: 'not-a-url', message: 'is not a valid web URI' },
    ]);
  });
});

describe('urlsToRegex', () => {
  it('returns an empty string for an empty list', () => {
    expect(urlsToRegex([])).toBe('');
  });

  it('builds an anchored regex for a single URL', () => {
    const pattern = urlsToRegex(['https://example.com/a/']);
    const re = new RegExp(pattern);

    expect(pattern.startsWith('^')).toBe(true);
    expect(pattern.endsWith('$')).toBe(true);
    expect(re.test('https://example.com/a/')).toBe(true);
    expect(re.test('https://example.com/a/extra')).toBe(false);
    expect(re.test('prefix-https://example.com/a/')).toBe(false);
  });

  it('condenses multiple URLs into a single anchored regex matching each input', () => {
    const urls = [
      'https://example.com/alpha/',
      'https://example.com/beta/',
      'https://example.com/gamma/sub/',
    ];
    const pattern = urlsToRegex(urls);
    const re = new RegExp(pattern);

    for (const url of urls) {
      expect(re.test(url)).toBe(true);
    }
    expect(re.test('https://example.com/delta/')).toBe(false);
  });
});

describe('processUrlInput', () => {
  it('ignores trailing blank lines without producing errors or corrupting the regex', () => {
    const result = processUrlInput(
      'https://example.com/one/\nhttps://example.com/two/\n\n',
    );

    expect(result.urls).toEqual([
      'https://example.com/one/',
      'https://example.com/two/',
    ]);
    expect(result.errors).toEqual([]);

    const re = new RegExp(result.regex);
    expect(re.test('https://example.com/one/')).toBe(true);
    expect(re.test('https://example.com/two/')).toBe(true);
    expect(re.test('')).toBe(false);
  });
});
