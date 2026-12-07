import type { EafaPreparationPort, EafaIssue } from './eafa-m2m.js';

export type EafaSimulationScenario = 'success' | 'warning' | 'rejected' | 'unavailable';

// Synthetic fixtures only. No HTTP, credentials, NAV endpoints or submission.
export function createEafaSimulator(scenario: EafaSimulationScenario): EafaPreparationPort {
  if (!['success', 'warning', 'rejected', 'unavailable'].includes(scenario)) throw new Error('Unknown simulation scenario');
  let sequence = 0;
  return {
    async validateXml(draft) {
      // Deliberately not an XSD validator: accept only the synthetic fixture.
      return draft.xml === '<simulation-fixture/>' && draft.taxpayerId === 'SIMULATION'
        ? [] : [{code:'SIM_FIXTURE_REQUIRED', severity:'ERROR', message:'Synthetic fixture required'}];
    },
    async prepareDraft(draft) {
      if (draft.xml !== '<simulation-fixture/>' || draft.taxpayerId !== 'SIMULATION') throw new Error('Synthetic fixture required');
      if (scenario === 'unavailable') throw new Error('Simulated service unavailable');
      const issues: EafaIssue[] = scenario === 'warning'
        ? [{code:'SIM_WARNING',severity:'WARNING',message:'Synthetic warning'}]
        : scenario === 'rejected' ? [{code:'SIM_REJECTED',severity:'ERROR',message:'Synthetic rejection'}] : [];
      return {draftId:'SIM-'+String(++sequence),issues};
    }
  };
}
