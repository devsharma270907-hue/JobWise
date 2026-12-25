import { useQuery } from '@tanstack/react-query';
import { client } from './client';

export interface SkillGapApiResponse {
  success: boolean;
  data: {
    userSkills?: string[];
    missingSkills?: Array<{
      skill: string;
      frequency?: number;
      priority?: string;
      impact?: string;
      resources?: Array<{ title: string; url?: string; provider?: string }>;
    }>;
    coveragePercent?: number;
    targetRoles?: string[];
    recommendations?: string[];
  };
}

export const useSkillGaps = () => {
  return useQuery({
    queryKey: ['skill-gaps'],
    queryFn: async () => {
      const res = await client.get<SkillGapApiResponse>('/skill-gaps');
      return res.data.data;
    },
  });
};
