import { describe, expect, it } from 'vitest';

import { getMatchedKeywords, normalizeKeywords } from './comments';

describe('normalizeKeywords', () => {
  it('trims, lowercases, dedupes, and removes blanks', () => {
    expect(
      normalizeKeywords([' Shopify ', 'checkout', '', 'SHOPIFY', '  returns'])
    ).toEqual(['shopify', 'checkout', 'returns']);
  });
});

describe('getMatchedKeywords', () => {
  it('returns keywords included in the comment body', () => {
    expect(
      getMatchedKeywords('Checkout app refunds are slow.', [
        'checkout',
        'theme',
        'refund',
      ])
    ).toEqual(['checkout', 'refund']);
  });
});
