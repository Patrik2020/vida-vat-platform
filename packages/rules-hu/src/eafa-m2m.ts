export const EAFA_SCHEMA_VERSION = '2.0' as const;
export const EAFA_SPEC_SOURCE = 'https://github.com/nav-gov-hu/eVAT/tree/master/docs/spec';

export type EafaIssue = Readonly<{ code: string; severity: 'ERROR' | 'WARNING'; message: string }>;
export type EafaDraft = Readonly<{ taxpayerId: string; period: string; xml: string; schemaVersion: typeof EAFA_SCHEMA_VERSION }>;
export interface EafaPreparationPort {
  validateXml(draft: EafaDraft): Promise<readonly EafaIssue[]>;
  prepareDraft(draft: EafaDraft): Promise<{ draftId: string; issues: readonly EafaIssue[] }>;
}

// Internal port, not a representation of NAV wire operations.
// Approval/submission is intentionally not exposed by this preparation adapter.
export async function prepareEafaDraft(port: EafaPreparationPort, draft: EafaDraft) {
  if (draft.schemaVersion !== EAFA_SCHEMA_VERSION || !draft.taxpayerId.trim() || !draft.period.trim() || !draft.xml.trim()) {
    throw new Error('Invalid eAFA v2 draft');
  }
  const snapshot = Object.freeze({ ...draft });
  const localIssues = await port.validateXml(snapshot);
  if (localIssues.some(issue => issue.severity !== 'WARNING')) {
    return { status: 'blocked' as const, draftId: null, issues: [...localIssues] };
  }
  const result = await port.prepareDraft(snapshot);
  if (!result.draftId.trim()) throw new Error('Missing draft identifier');
  const issues = [...localIssues, ...result.issues];
  return { status: issues.some(issue => issue.severity !== 'WARNING') ? 'blocked' as const : 'awaiting_review' as const, draftId: result.draftId, issues };
}
