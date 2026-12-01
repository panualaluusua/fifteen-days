import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { declaredDemoRecordDate, parsePageProperties } from './pageProperties';

const sample = (name: string) =>
  readFileSync(new URL(`../../test/fixtures/storage-${name}.xhtml`, import.meta.url), 'utf8');

describe('parsePageProperties (real storage format from the dev site)', () => {
  it('reads all rows of an effective SOP', () => {
    expect(parsePageProperties(sample('sop-042-v4'))).toEqual({
      sopId: 'SOP-042',
      version: '3.0',
      effectiveDate: '2026-02-01',
      status: 'Effective',
      retiredDate: null,
      owner: '557058:00000000-demo-0000-0000-000000000042',
    });
  });

  it('reads retired date', () => {
    expect(parsePageProperties(sample('sop-017-v2-retired'))).toMatchObject({
      sopId: 'SOP-017',
      status: 'Retired',
      retiredDate: '2026-04-01',
    });
  });

  it('empty effective date becomes null', () => {
    expect(parsePageProperties(sample('sop-060-v1-missing-date'))).toMatchObject({
      sopId: 'SOP-060',
      effectiveDate: null,
    });
  });

  it('returns all nulls when there is no Page Properties macro', () => {
    expect(parsePageProperties('<p>Just text, SOP ID: SOP-1</p>')).toEqual({
      sopId: null,
      version: null,
      effectiveDate: null,
      status: null,
      retiredDate: null,
      owner: null,
    });
  });

  it('tolerates attributes, entities, bold and label case', () => {
    const xhtml =
      '<ac:structured-macro ac:name="details" ac:schema-version="1" ac:macro-id="x"><ac:rich-text-body>' +
      '<table data-layout="default"><colgroup><col /></colgroup><tbody>' +
      '<tr><th class="c"><p><strong>sop id</strong></p></th><td><p> SOP-123&nbsp;</p></td></tr>' +
      '<tr><th>Effective date</th><td><p><time datetime="2025-05-06" /></p></td></tr>' +
      '<tr><th>Status</th><td>Effective &amp; approved</td></tr>' +
      '</tbody></table></ac:rich-text-body></ac:structured-macro>';
    expect(parsePageProperties(xhtml)).toMatchObject({
      sopId: 'SOP-123',
      effectiveDate: '2025-05-06',
      status: 'Effective & approved',
    });
  });

  it('only reads the details macro, not other tables', () => {
    const xhtml =
      '<table><tbody><tr><th>SOP ID</th><td>WRONG</td></tr></tbody></table>' +
      '<ac:structured-macro ac:name="details"><ac:rich-text-body><table><tbody>' +
      '<tr><th>SOP ID</th><td>SOP-1</td></tr></tbody></table></ac:rich-text-body></ac:structured-macro>';
    expect(parsePageProperties(xhtml).sopId).toBe('SOP-1');
  });
});

describe('declaredDemoRecordDate (synthetic demo pages only)', () => {
  const note = 'Synthetic demo content for Fifteen Days (Codegeist 2026). Not a real procedure.';
  it('reads the declared date from a synthetic demo page', () => {
    expect(declaredDemoRecordDate(`<p><em>${note} Demo record date: 2025-03-10.</em></p>`)).toBe('2025-03-10');
  });
  it('ignores the declaration on a page without the synthetic marker (real SOPs keep the Confluence save time)', () => {
    expect(declaredDemoRecordDate('<p>Demo record date: 2025-03-10</p>')).toBeNull();
  });
  it('ignores invalid dates and pages without a declaration', () => {
    expect(declaredDemoRecordDate(`<p>${note} Demo record date: 2025-02-30</p>`)).toBeNull();
    expect(declaredDemoRecordDate(`<p>${note}</p>`)).toBeNull();
  });
});
