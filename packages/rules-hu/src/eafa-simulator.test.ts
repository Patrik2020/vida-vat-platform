import { describe, expect, it } from 'vitest';
import { createEafaSimulator } from './eafa-simulator.js';
import { prepareEafaDraft } from './eafa-m2m.js';
import type { EafaDraft } from './eafa-m2m.js';
const draft: EafaDraft = {taxpayerId:'SIMULATION',period:'2027-07',xml:'<simulation-fixture/>',schemaVersion:'2.0'};
describe('offline eAFA simulator',()=>{
  it('prepares synthetic draft',async()=>expect(await prepareEafaDraft(createEafaSimulator('success'),draft)).toMatchObject({status:'awaiting_review',draftId:'SIM-1'}));
  it('returns warning',async()=>expect(await prepareEafaDraft(createEafaSimulator('warning'),draft)).toMatchObject({status:'awaiting_review',issues:[{code:'SIM_WARNING'}]}));
  it('blocks rejection',async()=>expect(await prepareEafaDraft(createEafaSimulator('rejected'),draft)).toMatchObject({status:'blocked'}));
  it('simulates outage',async()=>expect(prepareEafaDraft(createEafaSimulator('unavailable'),draft)).rejects.toThrow());
  it('blocks nonfixture payload',async()=>expect(await prepareEafaDraft(createEafaSimulator('success'),{...draft,xml:'<other/>'})).toMatchObject({status:'blocked',draftId:null}));
});
