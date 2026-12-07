import { describe, expect, it, vi } from 'vitest';
import { createEafaXmlValidator } from './eafa-xsd.js';
import type { EafaDraft } from './eafa-m2m.js';
const draft: EafaDraft = { taxpayerId:'test', period:'2027-07', xml:'<fixture/>', schemaVersion:'2.0' };
describe('eAFA XSD boundary', () => {
  it('blocks absent engine', async () => expect(await createEafaXmlValidator()(draft)).toMatchObject([{code:'XSD_UNAVAILABLE'}]));
  it('pins release', async () => {
    const validate = vi.fn(async () => ({valid:true,diagnostics:[]}));
    expect(await createEafaXmlValidator({validate})(draft)).toEqual([]);
    expect(validate).toHaveBeenCalledWith(draft.xml,'2.0.2');
  });
  it('blocks DTD', async () => {
    const validate = vi.fn(async () => ({valid:true,diagnostics:[]}));
    expect(await createEafaXmlValidator({validate})({...draft,xml:'<!DOCTYPE x><x/>'})).toMatchObject([{code:'XML_UNSAFE'}]);
    expect(validate).not.toHaveBeenCalled();
  });
  it('blocks invalid XML', async () => expect(await createEafaXmlValidator({validate:async()=>({valid:false,diagnostics:[]})})(draft)).toMatchObject([{code:'XSD_INVALID'}]));
  it('blocks engine failure', async () => expect(await createEafaXmlValidator({validate:async()=>{throw new Error('failure');}})(draft)).toMatchObject([{code:'XSD_ENGINE_FAILURE'}]));
});
