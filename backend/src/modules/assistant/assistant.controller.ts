import { Request, Response, NextFunction } from 'express';
import { assistantService } from './assistant.service.js';
import { AppError } from '../../utils/ownershipCheck.js';

export class AssistantController {
  async chat(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
      const result = await assistantService.chat(req.user._id, req.body);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const assistantController = new AssistantController();
