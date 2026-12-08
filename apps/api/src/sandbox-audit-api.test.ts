import { describe, expect, it, vi } from 'vitest';
import { buildServer } from './server.js';
import { verifySandboxAuditChain } from './sandbox-audit.js';
describe('sandbox audit integration', () => {
  it('links successful and unavailable outcomes without logging invalid input', async () => {
    vi.stubEnv('ENABLE_PLAYGROUND','true');
    const app = buildServer();
    try {
      const send = (payload: object) => app.inject({method:'POST',url:'/sandbox/eafa/prepare',payload});
      const first = await send({scenario:'success'});
      expect(first.statusCode).toBe(200);
      expect((await send({scenario:'invalid'})).statusCode).toBe(400);
      const second = await send({scenario:'unavailable'});
      expect(second.statusCode).toBe(503);
      const entries = [first.json().auditEntry,second.json().auditEntry];
      expect(entries.map(e=>e.sequence)).toEqual([1,2]);
      expect(entries.map(e=>e.outcome)).toEqual(['awaiting_review','unavailable']);
      expect(verifySandboxAuditChain(entries)).toBe(true);
    } finally { await app.close(); vi.unstubAllEnvs(); }
  });
});
