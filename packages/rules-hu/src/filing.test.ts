import { describe, expect, it } from 'vitest';
import { evaluateFilingChannel } from './filing.js';

const base = { periodStart: '2027-07-01', periodEnd: '2027-07-31', firstWave: true, statutoryFormException: false };
describe('Hungarian eAFA filing', () => {
  it('keeps June 2027 voluntary', () => {
    expect(evaluateFilingChannel({ ...base, periodStart: '2027-06-01', periodEnd: '2027-06-30' }).status).toBe('optional');
  });
  it('requires first wave from July 2027', () => {
    expect(evaluateFilingChannel(base).allowedChannels).toEqual(['eafa_web', 'eafa_m2m']);
  });
  it('does not guess first wave membership', () => {
    expect(evaluateFilingChannel({ ...base, firstWave: null }).status).toBe('manual_review');
  });
  it('requires general population in 2028', () => {
    expect(evaluateFilingChannel({ ...base, firstWave: false, periodStart: '2028-01-01', periodEnd: '2028-01-31' }).status).toBe('required');
  });
  it('preserves statutory exceptions and original correction channel family', () => {
    expect(evaluateFilingChannel({ ...base, statutoryFormException: true }).allowedChannels).toContain('form');
    expect(evaluateFilingChannel({ ...base, originalChannel: 'form' }).allowedChannels).toEqual(['form']);
    expect(evaluateFilingChannel({ ...base, originalChannel: 'eafa_web' }).allowedChannels).toEqual(['eafa_web', 'eafa_m2m']);
  });
  it('rejects invalid dates', () => {
    expect(() => evaluateFilingChannel({ ...base, periodEnd: '2027-02-30' })).toThrow();
  });
});
