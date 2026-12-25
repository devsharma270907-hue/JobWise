import { Router } from 'express';
import { assistantController } from './assistant.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { aiRateLimit } from '../../middleware/aiRateLimit.js';
import { validate } from '../../middleware/validate.js';
import { assistantChatSchema } from './assistant.schema.js';

const router = Router();

router.post(
  '/chat',
  requireAuth,
  aiRateLimit,
  validate({ body: assistantChatSchema }),
  (req, res, next) => {
    assistantController.chat(req, res, next);
  }
);

export const assistantRoutes = router;
