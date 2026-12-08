import { describe, expect, it } from 'vitest';
import { createSandboxAuditJournal, verifySandboxAuditChain } from './sandbox-audit.js';
describe('sandbox audit journal', () => {
  it('links events and detects modification', () => {
    const journal = createSandboxAuditJournal();
    journal.append('success','awaiting_review');
    journal.append('rejected','blocked');
    const entries = journal.snapshot();
    expect(verifySandboxAuditChain(entries)).toBe(true);
    expect(verifySandboxAuditChain(entries.map(e => ({...e, outcome:'unavailable'})))).toBe(false);
  });
  it('bounds retention and preserves sequence', () => {
    const journal = createSandboxAuditJournal(2);
    for(let i=0;i<3;i++) journal.append('success','awaiting_review');
    expect(journal.snapshot().map(e=>e.sequence)).toEqual([2,3]);
    expect(verifySandboxAuditChain(journal.snapshot())).toBe(true);
  });
  it('rejects invalid capacity', () => expect(()=>createSandboxAuditJournal(0)).toThrow());
});
