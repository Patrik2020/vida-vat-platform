import type { EafaDraft, EafaIssue } from './eafa-m2m.js';

export const EAFA_XSD_RELEASE = '2.0.2';
export const EAFA_XSD_NAMESPACE = 'http://schemas.nav.gov.hu/EAR/2.0/data';
export const EAFA_XSD_SOURCE = 'https://github.com/nav-gov-hu/eVAT/releases/tag/2.0.2';

export interface EafaSchemaEngine {
  validate(xml: string, release: string): Promise<{ valid: boolean; diagnostics: readonly string[] }>;
}

export function createEafaXmlValidator(engine?: EafaSchemaEngine) {
  return async (draft: EafaDraft): Promise<readonly EafaIssue[]> => {
    if (!engine) return [{ code: 'XSD_UNAVAILABLE', severity: 'ERROR', message: 'Reviewed local schema bundle and validator required' }];
    if (/<!\s*(?:DOCTYPE|ENTITY)\b/i.test(draft.xml)) return [{ code: 'XML_UNSAFE', severity: 'ERROR', message: 'DTD and entity declarations are forbidden' }];
    try {
      const result = await engine.validate(draft.xml, EAFA_XSD_RELEASE);
      if (result.valid === true) return [];
      return [{ code: 'XSD_INVALID', severity: 'ERROR', message: 'Document failed schema validation' }];
    } catch {
      return [{ code: 'XSD_ENGINE_FAILURE', severity: 'ERROR', message: 'Schema validation could not complete' }];
    }
  };
}
