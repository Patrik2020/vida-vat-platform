import { assertIsoDate } from './date-utils.js';

export const HU_FILING_RULESET = 'HU-EAFA-2026-LXXX-v1';
export type FilingChannel = 'form' | 'eafa_web' | 'eafa_m2m';
export type FilingInput = {
  periodStart: string;
  periodEnd: string;
  firstWave: boolean | null;
  statutoryFormException: boolean | null;
  originalChannel?: FilingChannel;
};

export function evaluateFilingChannel(input: FilingInput) {
  assertIsoDate(input.periodStart);
  assertIsoDate(input.periodEnd);
  if (input.periodStart > input.periodEnd) throw new Error('Invalid filing period');
  const phase = input.periodEnd < '2027-07-01' ? 'voluntary' :
    input.periodEnd < '2028-01-01' ? 'first_wave' : 'general';
  const base = { rulesetId: HU_FILING_RULESET, phase, legalBasis: '2026. évi LXXX. törvény 27., 33. §', sourceUrl: 'https://njt.jog.gov.hu/jogszabaly/2026-80-00-00' } as const;
  const eafa = ['eafa_web', 'eafa_m2m'] as const;
  const all = ['form', ...eafa] as const;
  if (input.originalChannel) {
    return { ...base, status: 'correction' as const, allowedChannels: input.originalChannel === 'form' ? ['form'] : [...eafa] };
  }
  if (phase === 'voluntary' || input.statutoryFormException === true || (phase === 'first_wave' && input.firstWave === false)) {
    return { ...base, status: 'optional' as const, allowedChannels: [...all] };
  }
  if (input.statutoryFormException !== false || (phase === 'first_wave' && input.firstWave !== true)) {
    return { ...base, status: 'manual_review' as const, allowedChannels: [] };
  }
  return { ...base, status: 'required' as const, allowedChannels: [...eafa] };
}
