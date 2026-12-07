import { describe, expect, it, vi } from 'vitest';
import { prepareEafaDraft } from './eafa-m2m.js';
import type { EafaDraft, EafaIssue } from './eafa-m2m.js';
const draft: EafaDraft = { taxpayerId:'test', period:'2027-07', xml:'<fixture/>', schemaVersion:'2.0' };
const error: EafaIssue = { code:'TEST', severity:'ERROR', message:'fixture' };
const warning: EafaIssue = { ...error, severity:'WARNING' };
const port = (local: EafaIssue[] = [], remote: EafaIssue[] = []) => ({
  validateXml: vi.fn(async () => local),
  prepareDraft: vi.fn(async () => ({draftId:'test-id', issues:remote}))
});
describe('eAFA preparation', () => {
  it('blocks local errors before transport', async () => {
    const p = port([error]);
    expect((await prepareEafaDraft(p,draft)).status).toBe('blocked');
    expect(p.prepareDraft).not.toHaveBeenCalled();
  });
  it('preserves warnings and requires review', async () => {
    expect(await prepareEafaDraft(port([warning]),draft)).toMatchObject({status:'awaiting_review', issues:[warning]});
  });
  it('blocks remote errors', async () => expect((await prepareEafaDraft(port([], [error]),draft)).status).toBe('blocked'));
  it('rejects empty payload', async () => expect(prepareEafaDraft(port(),{...draft,xml:''})).rejects.toThrow());
});
