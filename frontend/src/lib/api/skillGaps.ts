import { useQuery } from '@tanstack/react-query';
import { client } from './client';

export interface BackendSkillGapItem {
  skill: string;
  demandPercentage: number;
  priority: 'high' | 'medium' | 'low';
  suggestedProjects?: string[];
  recommendedResources?: Array<{ title: string; url?: string; provider?: string }>;
}

export interface MappedMissingSkill {
  skill: string;
  frequency: number;
  priority: string;
  impact?: string;
  suggestedProjects?: string[];
  resources: Array<{ title: string; url?: string; provider?: string }>;
}

export interface SkillGapApiResponse {
  success: boolean;
  data: {
    userSkills?: string[];
    targetRoles?: string[];
    gapList?: BackendSkillGapItem[];
    matchingScore?: number;
    missingSkills?: MappedMissingSkill[];
    coveragePercent?: number;
    recommendations?: string[];
  };
}

export const useSkillGaps = () => {
  return useQuery({
    queryKey: ['skill-gaps'],
    queryFn: async () => {
      const res = await client.get<SkillGapApiResponse>('/skill-gaps');
      const raw = res.data.data || {};
      const mappedMissing: MappedMissingSkill[] =
        raw.missingSkills ||
        (raw.gapList || []).map((g) => ({
          skill: g.skill,
          frequency: g.demandPercentage,
          priority: g.priority,
          impact: g.suggestedProjects?.[0],
          suggestedProjects: g.suggestedProjects || [],
          resources: g.recommendedResources || [],
        }));

      return {
        ...raw,
        missingSkills: mappedMissing,
        coveragePercent:
          typeof raw.coveragePercent === 'number'
            ? raw.coveragePercent
            : raw.matchingScore,
      };
    },
  });
};
