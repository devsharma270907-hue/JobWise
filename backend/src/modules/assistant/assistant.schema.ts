import { z } from 'zod';

export const assistantChatSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(2000),
      })
    )
    .max(12)
    .optional(),
});

export type AssistantChatInput = z.infer<typeof assistantChatSchema>;
