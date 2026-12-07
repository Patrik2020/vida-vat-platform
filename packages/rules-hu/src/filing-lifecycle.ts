import type { FilingChannel } from './filing.js';

export type FilingReceipt = Readonly<{
  id: string;
  taxpayerId: string;
  period: string;
  channel: FilingChannel;
  submittedAt: string;
  status: 'pending' | 'accepted' | 'rejected';
  correctionOf?: string;
  payloadHash: string;
  rulesetId: string;
}>;

// Pure projection of authoritative receipts; no local clock or arrival-order dependency.
export function projectFilingLifecycle(receipts: readonly FilingReceipt[]) {
  const unique = new Map<string, FilingReceipt>();
  for (const receipt of receipts) {
    if (!['form', 'eafa_web', 'eafa_m2m'].includes(receipt.channel) || !['pending', 'accepted', 'rejected'].includes(receipt.status) || receipt.correctionOf === receipt.id || receipt.correctionOf === '' || !receipt.id || !receipt.taxpayerId || !receipt.period || !receipt.payloadHash || !receipt.rulesetId ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(receipt.submittedAt) ||
        !Number.isFinite(Date.parse(receipt.submittedAt)) ||
        new Date(receipt.submittedAt).toISOString() !== receipt.submittedAt) throw new Error('Invalid receipt');
    const previous = unique.get(receipt.id);
    if (previous && (Array.from(new Set([...Object.keys(receipt), ...Object.keys(previous)])) as (keyof FilingReceipt)[]).some(key => receipt[key] !== previous[key])) throw new Error('Conflicting receipt ID');
    unique.set(receipt.id, receipt);
  }
  const ordered = [...unique.values()].sort((a,b) => a.submittedAt.localeCompare(b.submittedAt) || a.id.localeCompare(b.id));
  const first = ordered[0];
  if (first && ordered.some(r => r.taxpayerId !== first.taxpayerId || r.period !== first.period)) throw new Error('Mixed filing scope');
  const originals = ordered.filter(r => !r.correctionOf && r.status !== 'rejected');
  const original = originals[0];
  const review = (reason: string) => ({ status: 'manual_review' as const, reason, activeId: null, chain: [] as string[] });
  if (!original && ordered.some(r => r.correctionOf && r.status !== 'rejected')) return review('Correction without original');
  if (!original) return { status: 'no_accepted_original' as const, activeId: null, chain: [] as string[] };
  if (original.status === 'pending' || originals[1]?.submittedAt === original.submittedAt) return review('Original order or acceptance unresolved');
  const chain = [original.id];
  let active = original;
  const family = (channel: FilingChannel) => channel === 'form' ? 'form' : 'eafa';
  for (const receipt of ordered.filter(r => r.correctionOf && r.status !== 'rejected')) {
    if (receipt.status === 'pending' || receipt.correctionOf !== active.id ||
        receipt.submittedAt <= active.submittedAt || family(receipt.channel) !== family(original.channel)) return review('Correction chain unresolved');
    chain.push(receipt.id);
    active = receipt;
  }
  return { status: 'resolved' as const, activeId: active.id, chain, duplicateOriginalIds: originals.slice(1).map(r => r.id) };
}
