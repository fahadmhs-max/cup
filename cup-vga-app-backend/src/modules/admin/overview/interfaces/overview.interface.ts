import { AdminUser } from '../../users/interfaces';
import { AdminRestaurant } from '../../restaurants/interfaces';

export type OverviewStatKey =
  | 'totalUsers'
  | 'totalRestaurants'
  | 'pendingApprovals'
  | 'categories'
  | 'activeBanners';

export interface OverviewStat {
  key: OverviewStatKey;
  value: number;
  delta: number;
}

export interface SignupsByDayEntry {
  label: string;
  value: number;
}

export interface OverviewData {
  stats: OverviewStat[];
  recentSignups: AdminUser[];
  awaitingApproval: AdminRestaurant[];
  signupsByDay: SignupsByDayEntry[];
}
