import { SimulationResult } from './types';

const STORAGE_KEY = 'feature-impact-simulations';
const MAX_HISTORY = 50;

export function getSimulations(): SimulationResult[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const simulations: SimulationResult[] = JSON.parse(stored);

    // Deduplicate by ID (cleans up any existing duplicates)
    const seen = new Set<string>();
    const unique = simulations.filter(s => {
      if (seen.has(s.id)) return false;
      seen.add(s.id);
      return true;
    });

    if (unique.length !== simulations.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
    }

    return unique;
  } catch {
    return [];
  }
}

export function saveSimulation(simulation: SimulationResult): void {
  if (typeof window === 'undefined') return;

  const existing = getSimulations();

  // Skip if already saved (e.g. StrictMode double-fire that slipped through)
  if (existing.some(s => s.id === simulation.id)) return;

  const updated = [simulation, ...existing].slice(0, MAX_HISTORY);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function getSimulation(id: string): SimulationResult | undefined {
  return getSimulations().find(s => s.id === id);
}

export function deleteSimulation(id: string): void {
  if (typeof window === 'undefined') return;

  const updated = getSimulations().filter(s => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function clearAllSimulations(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}
