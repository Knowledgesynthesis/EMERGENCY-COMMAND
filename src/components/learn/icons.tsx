import { Activity, Ambulance, Brain, Flame, HeartPulse, ScanLine, ShieldAlert, Zap, type LucideIcon } from 'lucide-react';
import type { Module } from '@/content/modules';

export const moduleIcon: Record<Module['icon'], LucideIcon> = {
  heart: HeartPulse, brain: Brain, flame: Flame, shield: ShieldAlert, zap: Zap, scan: ScanLine, ambulance: Ambulance, activity: Activity,
};
