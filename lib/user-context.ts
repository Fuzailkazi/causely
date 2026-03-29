export type ProductStage = 'idea' | 'early' | 'growth' | 'scale';

export interface RoadmapFeature {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'simulated' | 'shipped' | 'dropped';
  simulationId?: string;
}

export interface UserContext {
  role: string;
  company: string;
  productDescription?: string; // one-line description of what the product does
  productStage: ProductStage;
  baselineMetrics: {
    activation?: number;
    retention?: number;
    revenue?: number;
    nps?: number;
  };
  roadmapFeatures: RoadmapFeature[];
  completedOnboarding: boolean;
  createdAt: string;
}

const STORAGE_KEY = 'causely_user_context';

export function getUserContext(): UserContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserContext) : null;
  } catch {
    return null;
  }
}

export function saveUserContext(ctx: UserContext): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ctx));
}

export function hasCompletedOnboarding(): boolean {
  return getUserContext()?.completedOnboarding === true;
}

export function addRoadmapFeature(feature: Omit<RoadmapFeature, 'id'>): UserContext | null {
  const ctx = getUserContext();
  if (!ctx) return null;
  const updated: UserContext = {
    ...ctx,
    roadmapFeatures: [
      ...ctx.roadmapFeatures,
      { ...feature, id: Math.random().toString(36).slice(2) },
    ],
  };
  saveUserContext(updated);
  return updated;
}

export function updateFeatureStatus(
  featureId: string,
  status: RoadmapFeature['status'],
  simulationId?: string
): UserContext | null {
  const ctx = getUserContext();
  if (!ctx) return null;
  const updated: UserContext = {
    ...ctx,
    roadmapFeatures: ctx.roadmapFeatures.map(f =>
      f.id === featureId ? { ...f, status, ...(simulationId && { simulationId }) } : f
    ),
  };
  saveUserContext(updated);
  return updated;
}

export function clearUserContext(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

export const STAGE_LABELS: Record<ProductStage, string> = {
  idea: 'Idea / Pre-launch',
  early: 'Early traction',
  growth: 'Growth',
  scale: 'Scale',
};

export const ROLE_OPTIONS = [
  'Product Manager',
  'Founder / CEO',
  'Product Designer',
  'Engineer',
  'Growth / Marketing',
  'Other',
];
