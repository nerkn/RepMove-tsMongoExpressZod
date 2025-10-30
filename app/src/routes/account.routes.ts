import { Router, Request, Response } from 'express';
import { validateBody } from '../middleware/validation.middleware';
import { createOrUpdateAccountPayloadSchema } from '../schemas/account.schema';
import { createAccount, updateAccount, getAccountStats } from '../services/account.service';

const router = Router();

router.post(
  '/accounts',
  validateBody(createOrUpdateAccountPayloadSchema),
  async (req: Request, res: Response) => {
    try {
      const result = await createAccount(req.body);

      if (!result.success) {
        return res.status(400).json({ errors: result.errors });
      }

      return res.status(201).json(result.data);
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
);

router.put(
  '/accounts/:id',
  validateBody(createOrUpdateAccountPayloadSchema),
  async (req: Request, res: Response) => {
    try {
      const result = await updateAccount(req.params.id, req.body);

      if (!result.success) {
        if ('error' in result) {
          return res.status(404).json({ error: result.error });
        }
        return res.status(400).json({ errors: result.errors });
      }

      return res.status(200).json(result.data);
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
);

router.get('/accounts/stats', async (req: Request, res: Response) => {
  try {
    const stats = await getAccountStats();
    return res.status(200).json(stats);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
