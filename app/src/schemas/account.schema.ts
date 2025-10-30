import { z } from 'zod';
import { baseModelSchema } from './base.schema';

export const accountScopeEnum = z.enum(['account', 'prospect', 'child']);

export const createOrUpdateAccountPayloadSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  scope: accountScopeEnum
});

export const accountSchema = createOrUpdateAccountPayloadSchema.merge(baseModelSchema);

export type AccountScope = z.infer<typeof accountScopeEnum>;
export type CreateOrUpdateAccountPayload = z.infer<typeof createOrUpdateAccountPayloadSchema>;
export type Account = z.infer<typeof accountSchema>;
