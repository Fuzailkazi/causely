import { SimulationResult } from './types';

const STORAGE_KEY = 'feature-impact-simulations';
const MAX_HISTORY = 50;

export function saveSimulation(simulation: SimulationResult): void {
  if (typeof window === 'undefined') return;

  const existing = getSimulations();
  const updated = [simulation, ...existing].slice(0, MAX_HISTORY);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function getSimulations(): SimulationResult[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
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
