import { describe, expect, it } from 'vitest';
import { projectFilingLifecycle } from './filing-lifecycle.js';
import type { FilingReceipt } from './filing-lifecycle.js';
const a: FilingReceipt = { id: 'a', taxpayerId: 'test', period: '2027-07', channel: 'eafa_web', submittedAt: '2027-08-01T10:00:00.000Z', status: 'accepted', payloadHash: 'test-hash', rulesetId: 'test-v1' };
const b: FilingReceipt = { ...a, id: 'b', submittedAt: '2027-08-01T11:00:00.000Z', channel: 'eafa_m2m' };
describe('filing lifecycle', () => {
  it('uses submission time rather than arrival order', () => expect(projectFilingLifecycle([b,a,a])).toMatchObject({ activeId: 'a', duplicateOriginalIds: ['b'] }));
  it('links accepted corrections', () => expect(projectFilingLifecycle([{...b, correctionOf:'a'},a])).toMatchObject({ activeId:'b', chain:['a','b'] }));
  it('blocks cross-channel-family corrections', () => expect(projectFilingLifecycle([a,{...b, correctionOf:'a', channel:'form'}]).status).toBe('manual_review'));
  it('does not guess simultaneous order', () => expect(projectFilingLifecycle([a,{...b,submittedAt:a.submittedAt}]).status).toBe('manual_review'));
  it('waits for earlier pending original', () => expect(projectFilingLifecycle([{...a,status:'pending'},b]).status).toBe('manual_review'));
  it('rejects mixed taxpayers', () => expect(() => projectFilingLifecycle([a,{...b,taxpayerId:'other'}])).toThrow());
  it('rejects conflicting IDs', () => expect(() => projectFilingLifecycle([a,{...a,status:'rejected'}])).toThrow());
});
