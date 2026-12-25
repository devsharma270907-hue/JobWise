export type SkillCategoryId =
  | 'languages'
  | 'frontend'
  | 'backend'
  | 'data'
  | 'cloud'
  | 'tools'
  | 'core'
  | 'other';

export interface SkillCategoryMeta {
  id: SkillCategoryId;
  label: string;
  accent: string;
  tint: string;
  border: string;
  keywords: string[];
}

export const SKILL_CATEGORIES: SkillCategoryMeta[] = [
  {
    id: 'languages',
    label: 'Languages',
    accent: '#2563eb',
    tint: 'rgba(37, 99, 235, 0.12)',
    border: 'rgba(37, 99, 235, 0.30)',
    keywords: [
      'typescript', 'javascript', 'python', 'java', 'c++', 'c#', 'go', 'golang',
      'rust', 'ruby', 'php', 'kotlin', 'swift', 'sql', 'html', 'html5', 'css', 'css3', 'bash', 'shell', 'r', 'scala',
    ],
  },
  {
    id: 'frontend',
    label: 'Frontend & UI',
    accent: '#7c3aed',
    tint: 'rgba(124, 58, 237, 0.12)',
    border: 'rgba(124, 58, 237, 0.30)',
    keywords: [
      'react', 'next.js', 'nextjs', 'vue', 'vue.js', 'angular', 'svelte', 'redux',
      'tailwindcss', 'tailwind', 'tailwind css', 'sass', 'scss', 'figma', 'ui/ux',
      'material ui', 'chakra', 'framer motion', 'storybook', 'responsive design',
    ],
  },
  {
    id: 'backend',
    label: 'Backend & APIs',
    accent: '#0891b2',
    tint: 'rgba(8, 145, 178, 0.12)',
    border: 'rgba(8, 145, 178, 0.30)',
    keywords: [
      'node.js', 'nodejs', 'express', 'express.js', 'fastapi', 'django', 'flask',
      'spring boot', 'spring', '.net', 'dotnet', 'graphql', 'rest', 'rest api',
      'restful', 'websockets', 'websocket', 'grpc', 'microservices', 'trpc', 'nestjs',
    ],
  },
  {
    id: 'data',
    label: 'Databases, AI & Data',
    accent: '#059669',
    tint: 'rgba(5, 150, 105, 0.12)',
    border: 'rgba(5, 150, 105, 0.30)',
    keywords: [
      'mongodb', 'postgresql', 'postgres', 'mysql', 'sqlite', 'redis', 'firebase',
      'supabase', 'prisma', 'mongoose', 'elasticsearch', 'dynamodb', 'tableau',
      'google analytics', 'amplitude', 'machine learning', 'deep learning', 'tensorflow',
      'pytorch', 'pandas', 'numpy', 'scikit-learn', 'data analysis', 'data science',
      'nlp', 'llm', 'rag', 'openai', 'langchain',
    ],
  },
  {
    id: 'cloud',
    label: 'Cloud & DevOps',
    accent: '#d97706',
    tint: 'rgba(217, 119, 6, 0.12)',
    border: 'rgba(217, 119, 6, 0.30)',
    keywords: [
      'aws', 'gcp', 'google cloud', 'azure', 'docker', 'kubernetes', 'k8s',
      'terraform', 'linux', 'nginx', 'ci/cd', 'cicd', 'git', 'github', 'github actions',
      'gitlab', 'jenkins', 'vercel', 'render', 'netlify', 'helm',
    ],
  },
  {
    id: 'tools',
    label: 'Testing & Tooling',
    accent: '#db2777',
    tint: 'rgba(219, 39, 119, 0.12)',
    border: 'rgba(219, 39, 119, 0.30)',
    keywords: [
      'jest', 'vitest', 'mocha', 'cypress', 'playwright', 'selenium', 'pytest',
      'postman', 'jira', 'confluence', 'vite', 'webpack', 'babel', 'eslint', 'prettier', 'notion',
    ],
  },
  {
    id: 'core',
    label: 'Core & Soft Skills',
    accent: '#4f46e5',
    tint: 'rgba(79, 70, 229, 0.12)',
    border: 'rgba(79, 70, 229, 0.30)',
    keywords: [
      'system design', 'agile', 'scrum', 'kanban', 'product management', 'product strategy',
      'roadmapping', 'user research', 'a/b testing', 'go-to-market', 'stakeholder management',
      'rice', 'saas', 'public speaking', 'technical leadership', 'leadership', 'problem solving',
      'communication', 'collaboration', 'mentoring', 'oop', 'data structures', 'algorithms', 'tdd',
    ],
  },
];

export const OTHER_CATEGORY_META: SkillCategoryMeta = {
  id: 'other',
  label: 'Additional Skills',
  accent: 'var(--primary)',
  tint: 'var(--primary-light)',
  border: 'var(--border-strong)',
  keywords: [],
};

export interface CategorizedSkill {
  name: string;
  category: SkillCategoryMeta;
  inExperience: boolean;
}

export interface SkillGroup {
  meta: SkillCategoryMeta;
  skills: CategorizedSkill[];
}

export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function skillRegex(skill: string): RegExp {
  return new RegExp(`(?:^|[^a-zA-Z0-9+#.])${escapeRegex(skill)}(?=$|[^a-zA-Z0-9+#.])`, 'i');
}

export function categorizeSkill(skill: string): SkillCategoryMeta {
  const norm = skill.trim().toLowerCase();
  for (const cat of SKILL_CATEGORIES) {
    if (cat.keywords.some((kw) => kw === norm)) {
      return cat;
    }
  }
  for (const cat of SKILL_CATEGORIES) {
    if (cat.keywords.some((kw) => kw.length >= 4 && norm.includes(kw))) {
      return cat;
    }
  }
  return OTHER_CATEGORY_META;
}

export function groupSkills(skills: string[], experienceText: string): SkillGroup[] {
  const seen = new Set<string>();
  const map = new Map<SkillCategoryId, SkillGroup>();

  for (const raw of skills) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const meta = categorizeSkill(clean);
    const inExperience = experienceText.length > 0 && skillRegex(clean).test(experienceText);

    const existing = map.get(meta.id);
    if (existing) {
      existing.skills.push({ name: clean, category: meta, inExperience });
    } else {
      map.set(meta.id, {
        meta,
        skills: [{ name: clean, category: meta, inExperience }],
      });
    }
  }

  // Sort skills inside each group so experience-backed skills appear first
  for (const group of map.values()) {
    group.skills.sort((a, b) => Number(b.inExperience) - Number(a.inExperience));
  }

  const order = [...SKILL_CATEGORIES.map((c) => c.id), 'other' as SkillCategoryId];
  return order
    .map((id) => map.get(id))
    .filter((g): g is SkillGroup => Boolean(g));
}
