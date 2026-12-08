import { createHash } from 'node:crypto';

export type SandboxOutcome = 'awaiting_review' | 'blocked' | 'unavailable';
export type SandboxScenario = 'success' | 'warning' | 'rejected' | 'unavailable';
export type SandboxAuditEntry = Readonly<{
  sequence: number;
  scenario: SandboxScenario;
  outcome: SandboxOutcome;
  recordedAt: string;
  previousHash: string;
  hash: string;
}>;

function digest(entry: Omit<SandboxAuditEntry, 'hash'>): string {
  return createHash('sha256').update(JSON.stringify([entry.sequence, entry.scenario, entry.outcome, entry.recordedAt, entry.previousHash])).digest('hex');
}

// Process-local, synthetic metadata only. Not a durable or externally anchored audit store.
export function createSandboxAuditJournal(capacity = 1000, clock = () => new Date()) {
  if (!Number.isSafeInteger(capacity) || capacity < 1 || capacity > 10000) throw new Error('Invalid audit capacity');
  const entries: SandboxAuditEntry[] = [];
  let sequence = 0;
  let previousHash = 'GENESIS';
  return {
    append(scenario: SandboxScenario, outcome: SandboxOutcome) {
      if (!['success','warning','rejected','unavailable'].includes(scenario) || !['awaiting_review','blocked','unavailable'].includes(outcome)) throw new Error('Invalid synthetic audit event');
      const body = {sequence: sequence + 1, scenario, outcome, recordedAt: clock().toISOString(), previousHash};
      const entry = Object.freeze({...body, hash: digest(body)});
      sequence = entry.sequence;
      previousHash = entry.hash;
      entries.push(entry);
      if (entries.length > capacity) entries.shift();
      return entry;
    },
    snapshot(): readonly SandboxAuditEntry[] { return entries.slice(); }
  };
}
export function verifySandboxAuditChain(entries: readonly SandboxAuditEntry[]): boolean {
  return entries.every((entry, index) => entry.hash === digest(entry) &&
    (index === 0 || (entry.sequence === entries[index-1]!.sequence + 1 && entry.previousHash === entries[index-1]!.hash)));
}
