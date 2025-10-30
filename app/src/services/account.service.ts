import { Collection, ObjectId } from 'mongodb';
import { z } from 'zod';
import { getDatabase } from '../db/mongodb';
import {
  CreateOrUpdateAccountPayload,
  createOrUpdateAccountPayloadSchema,
  Account
} from '../schemas/account.schema';

const COLLECTION_NAME = 'Accounts';

const getAccountsCollection = (): Collection => {
  return getDatabase().collection(COLLECTION_NAME);
};

const validateCreatePayload = (payload: CreateOrUpdateAccountPayload & Partial<Account>) => {
  const schemaWithoutUpdatedAt = createOrUpdateAccountPayloadSchema.extend({
    createdAt: z.date().optional(),
    updatedAt: z.never().optional()
  });

  const result = schemaWithoutUpdatedAt.safeParse(payload);

  if (!result.success) {
    return { success: false as const, errors: result.error.issues };
  }

  return { success: true as const };
};

const validateUpdatePayload = (payload: CreateOrUpdateAccountPayload & Partial<Account>) => {
  const schemaWithoutCreatedAt = createOrUpdateAccountPayloadSchema.extend({
    createdAt: z.never().optional(),
    updatedAt: z.date().optional()
  });

  const result = schemaWithoutCreatedAt.safeParse(payload);

  if (!result.success) {
    return { success: false as const, errors: result.error.issues };
  }

  return { success: true as const };
};

export const createAccount = async (payload: CreateOrUpdateAccountPayload) => {
  const validation = validateCreatePayload(payload);

  if (!validation.success) {
    return { success: false as const, errors: validation.errors };
  }

  const collection = getAccountsCollection();
  const now = new Date();

  const account = {
    ...payload,
    createdAt: now,
    updatedAt: now
  };

  const result = await collection.insertOne(account);

  return {
    success: true as const,
    data: {
      _id: result.insertedId,
      ...account
    }
  };
};

export const updateAccount = async (id: string, payload: CreateOrUpdateAccountPayload) => {
  const validation = validateUpdatePayload(payload);

  if (!validation.success) {
    return { success: false as const, errors: validation.errors };
  }

  const collection = getAccountsCollection();
  const now = new Date();

  const updateData = {
    ...payload,
    updatedAt: now
  };

  const result = await collection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: updateData },
    { returnDocument: 'after' }
  );

  if (!result) {
    return { success: false as const, error: 'Account not found' };
  }

  return {
    success: true as const,
    data: result
  };
};

export const getAccountStats = async () => {
  const collection = getAccountsCollection();

  const stats = await collection.aggregate([
    {
      $group: {
        _id: '$scope',
        count: { $sum: 1 }
      }
    }
  ]).toArray();

  const result = {
    accounts: 0,
    prospects: 0,
    children: 0
  };

  stats.forEach(stat => {
    if (stat._id === 'account') {
      result.accounts = stat.count;
    } else if (stat._id === 'prospect') {
      result.prospects = stat.count;
    } else if (stat._id === 'child') {
      result.children = stat.count;
    }
  });

  return result;
};
