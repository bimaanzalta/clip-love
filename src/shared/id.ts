import { randomUUID } from 'node:crypto';

export const newCandidateId = (): string => `hook_${randomUUID()}`;
