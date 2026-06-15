'use client';

export interface Reading {
  id: string;
  question: string;
  cards: string[];
  interpretation: string;
  theme: string;
  questionType: string;
  timestamp: number;
}

export interface UserProfile {
  name: string;
  createdAt: number;
  readings: Reading[];
}

const STORAGE_KEY = 'tarot_user_profile';

export function getProfile(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile: UserProfile): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

export function createProfile(name: string): UserProfile {
  const profile: UserProfile = { name, createdAt: Date.now(), readings: [] };
  saveProfile(profile);
  return profile;
}

export function addReading(reading: Omit<Reading, 'id' | 'timestamp'>): Reading {
  const profile = getProfile();
  if (!profile) throw new Error('No profile');
  const newReading: Reading = {
    ...reading,
    id: `reading-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    timestamp: Date.now(),
  };
  profile.readings.unshift(newReading);
  saveProfile(profile);
  return newReading;
}

export function getReadings(): Reading[] {
  return getProfile()?.readings ?? [];
}
