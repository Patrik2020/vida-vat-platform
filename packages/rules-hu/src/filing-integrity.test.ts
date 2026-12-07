import { describe, expect, it } from 'vitest';
import { projectFilingLifecycle } from './filing-lifecycle.js';
import type { FilingReceipt } from './filing-lifecycle.js';
const receipt: FilingReceipt = {id:'a', taxpayerId:'test',period:'2027-07',channel:'form',submittedAt:'2027-08-01T00:00:00.000Z',status:'accepted',payloadHash:'fixture',rulesetId:'fixture'};
describe('receipt integrity',()=>{
  it('rejects conflicting optional fields in either order',()=>{
    const correction={...receipt,correctionOf:'b'};
    expect(()=>projectFilingLifecycle([receipt,correction])).toThrow();
    expect(()=>projectFilingLifecycle([correction,receipt])).toThrow();
  });
  it('flags orphan correction',()=>expect(projectFilingLifecycle([{...receipt,correctionOf:'b'}]).status).toBe('manual_review'));
  it('rejects self reference',()=>expect(()=>projectFilingLifecycle([{...receipt,correctionOf:'a'}])).toThrow());
});
