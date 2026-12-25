import { useMutation } from '@tanstack/react-query';
import { client } from './client';
import { useAuth } from '../../auth/AuthProvider';

export interface AssistantChatResponse {
  reply: string;
  suggestedAction?: {
    label: string;
    route: string;
  };
  tokensUsed: number;
  modelVersion: string;
  aiUsage: {
    monthlyTokensUsed: number;
    monthlyBudget: number;
  };
}

export const useAssistantChat = () => {
  const { refreshProfile } = useAuth();
  return useMutation({
    mutationFn: async (payload: {
      message: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    }) => {
      const res = await client.post<{ success: boolean; data: AssistantChatResponse }>(
        '/assistant/chat',
        payload
      );
      return res.data.data;
    },
    onSuccess: async () => {
      await refreshProfile();
    },
  });
};
