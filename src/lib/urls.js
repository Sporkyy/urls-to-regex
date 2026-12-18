import { condense } from 'strings-to-regex';

/**
 * Split raw multiline textarea input into trimmed, non-empty lines.
 * @param {string} input
 * @returns {string[]}
 */
export function parseUrlLines(input) {
  if (typeof input !== 'string' || input.trim() === '') {
    return [];
  }

  return input
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
}

/**
 * Return true if the string is a well-formed HTTP or HTTPS URL without whitespace.
 * @param {string} str
 * @returns {boolean}
 */
export function isValidWebUrl(str) {
  if (typeof str !== 'string' || !str || /\s/.test(str)) {
    return false;
  }

  try {
    const url = new URL(str);
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      url.hostname.length > 0
    );
  } catch {
    return false;
  }
}

/**
 * Validate a list of URLs, requiring valid web URIs that end with a slash.
 * @param {string[]} urls
 * @returns {Array<{ url: string, message: string }>}
 */
export function findUrlErrors(urls) {
  const errors = [];

  for (const url of urls) {
    if (!isValidWebUrl(url)) {
      errors.push({ url, message: 'is not a valid web URI' });
    } else if (!url.endsWith('/')) {
      errors.push({ url, message: 'does not end in a slash' });
    }
  }

  return errors;
}

/**
 * Condense a list of URLs into an anchored regex pattern string.
 * @param {string[]} urls
 * @returns {string}
 */
export function urlsToRegex(urls) {
  if (!Array.isArray(urls) || urls.length === 0) {
    return '';
  }

  const regex = condense(urls);
  return `^${regex.source}$`;
}

/**
 * Parse raw multiline input into URLs, validation errors, and an anchored regex.
 * @param {string} input
 * @returns {{ urls: string[], errors: Array<{ url: string, message: string }>, regex: string }}
 */
export function processUrlInput(input) {
  const urls = parseUrlLines(input);
  const errors = findUrlErrors(urls);
  const regex = urlsToRegex(urls);
  return { urls, errors, regex };
}
