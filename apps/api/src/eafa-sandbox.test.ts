import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildServer } from './server.js';

const apps: ReturnType<typeof buildServer>[] = [];
function app(enabled: boolean) {
  vi.stubEnv('ENABLE_PLAYGROUND', String(enabled));
  const instance = buildServer();
  apps.push(instance);
  return instance;
}
afterEach(async () => {
  try { await Promise.all(apps.splice(0).map(instance => instance.close())); }
  finally { vi.unstubAllEnvs(); vi.restoreAllMocks(); }
});

describe('eAFA sandbox API', () => {
  const url = '/sandbox/eafa/prepare';
  it('is absent when sandbox is disabled', async () => {
    expect((await app(false).inject({method:'POST',url,payload:{scenario:'success'}})).statusCode).toBe(404);
  });
  it.each([
    ['success',200,'awaiting_review'],
    ['warning',200,'awaiting_review'],
    ['rejected',200,'blocked'],
    ['unavailable',503,'unavailable']
  ] as const)('handles %s without fetch', async (scenario, code, status) => {
    const network = vi.spyOn(globalThis,'fetch').mockRejectedValue(new Error('Network forbidden'));
    const response = await app(true).inject({method:'POST',url,payload:{scenario}});
    expect(response.statusCode).toBe(code);
    expect(response.json()).toMatchObject({simulation:true,navTransmission:false,status});
    expect(network).not.toHaveBeenCalled();
  });
  it.each([
    {scenario:'success',xml:'<fixture/>'},
    {scenario:'success',taxpayerId:'SIMULATION'},
    {scenario:'real'},
    {}
  ])('rejects unsupported payload %j', async payload => {
    expect((await app(true).inject({method:'POST',url,payload})).statusCode).toBe(400);
  });
});
