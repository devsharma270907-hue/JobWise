import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from './client';
import { useAuth } from '../../auth/AuthProvider';

export interface InterviewEvaluation {
  answer: string;
  score: number;
  strengths: string[];
  improvements: string[];
  feedback?: string;
  evaluatedAt?: string;
}

export interface InterviewQuestion {
  id: string;
  type: string;
  question: string;
  context?: string;
  userAnswers: InterviewEvaluation[];
}

export interface InterviewSession {
  _id: string;
  jobTitle: string;
  company: string;
  questions: InterviewQuestion[];
  createdAt: string;
  updatedAt: string;
}

export const useInterviewSessions = () => {
  return useQuery({
    queryKey: ['interview-prep'],
    queryFn: async () => {
      const res = await client.get<{ success: boolean; data: InterviewSession[] }>('/interview-prep');
      return res.data.data || [];
    },
  });
};

export const useGenerateInterview = () => {
  const queryClient = useQueryClient();
  const { refreshProfile } = useAuth();
  return useMutation({
    mutationFn: async (payload: { jobTitle: string; company: string; description?: string; jobId?: string }) => {
      const res = await client.post<{
        success: boolean;
        data: { session: InterviewSession; modelVersion: string };
      }>('/interview-prep/generate', payload);
      return res.data.data;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['interview-prep'] });
      await refreshProfile();
    },
  });
};

export const useEvaluateAnswer = () => {
  const queryClient = useQueryClient();
  const { refreshProfile } = useAuth();
  return useMutation({
    mutationFn: async ({
      sessionId,
      questionId,
      answer,
    }: {
      sessionId: string;
      questionId: string;
      answer: string;
    }) => {
      const res = await client.post<{
        success: boolean;
        data: {
          evaluation: {
            score: number;
            strengths: string[];
            improvements: string[];
            feedback?: string;
          };
          questionId: string;
          modelVersion: string;
        };
      }>(`/interview-prep/${sessionId}/evaluate`, { questionId, answer });
      return res.data.data;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['interview-prep'] });
      await refreshProfile();
    },
  });
};
