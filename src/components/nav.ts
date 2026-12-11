import { Dumbbell, LayoutDashboard, Library, TrendingUp, User } from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/workout', label: 'My Workout', icon: Dumbbell, end: false },
  { to: '/library', label: 'Exercise Library', short: 'Library', icon: Library, end: false },
  { to: '/progress', label: 'Progress', icon: TrendingUp, end: false },
  { to: '/profile', label: 'Profile', icon: User, end: false },
] as const;
