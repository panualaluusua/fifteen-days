import { describe, expect, it } from 'vitest';
import { adfToText, storageToText } from './text';

describe('storageToText', () => {
  it('keeps paragraph and list structure as lines and decodes entities', () => {
    const x =
      '<ac:structured-macro ac:name="info"><ac:rich-text-body><p>Note</p></ac:rich-text-body></ac:structured-macro>' +
      '<p>1. Your firm failed to test (21 CFR 211.84(d)(1)).</p><p>In response &amp; provide:</p>' +
      '<ul><li><p>A plan</p></li><li>o sub item</li></ul><h2>Conclusion</h2><p>a<br/>b</p>';
    expect(storageToText(x)).toBe(
      'Note\n1. Your firm failed to test (21 CFR 211.84(d)(1)).\nIn response & provide:\nA plan\no sub item\nConclusion\na\nb',
    );
  });
});

describe('adfToText', () => {
  it('joins paragraphs with newlines', () => {
    const doc = {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'Event date: 2026-01-14' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'OOS ' }, { type: 'text', text: 'assay' }] },
      ],
    };
    expect(adfToText(doc)).toBe('Event date: 2026-01-14\nOOS assay');
    expect(adfToText(null)).toBe('');
  });
});

import { firstSentence } from './text';

describe('firstSentence', () => {
  it('does not stop at U.S. or e.g.', () => {
    expect(firstSentence('A review of products in the U.S. market and within expiry. Then more.')).toBe(
      'A review of products in the U.S. market and within expiry.',
    );
    expect(firstSentence('Assess equipment, e.g. blenders. Next.')).toBe('Assess equipment, e.g. blenders.');
    expect(firstSentence('Your firm failed to test (21 CFR 211.84(d)(1)). Specifically, x.')).toBe(
      'Your firm failed to test (21 CFR 211.84(d)(1)).',
    );
    expect(firstSentence('No period at all')).toBe('No period at all');
    expect(firstSentence('Long sentence here.', 6)).toBe('Long …');
  });
});
