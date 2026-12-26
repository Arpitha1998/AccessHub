import type { RoleId } from './roles';

/** Illustrative sample data for the hero preview. Not real accounts. */
export interface Person { name: string; role: string; active: boolean; minRank: number }

export const people: Person[] = [
  { name: 'Priya Nair', role: 'User', active: true, minRank: 1 },
  { name: 'Daniel Okafor', role: 'User', active: true, minRank: 2 },
  { name: 'Mei Tanaka', role: 'User', active: false, minRank: 2 },
  { name: 'Rahul Verma', role: 'Manager', active: true, minRank: 3 },
  { name: 'Sofia Marin', role: 'Admin', active: true, minRank: 4 },
];

export const menu: { label: string; minRank: number }[] = [
  { label: 'My profile', minRank: 1 },
  { label: 'My team', minRank: 2 },
  { label: 'All users', minRank: 3 },
  { label: 'Roles', minRank: 3 },
  { label: 'Admins', minRank: 4 },
  { label: 'System settings', minRank: 4 },
];

export const views: Record<RoleId, { title: string; count: string }> = {
  superAdmin: { title: 'Everyone, including admins', count: '254 accounts' },
  admin: { title: 'Organisation directory', count: '248 accounts' },
  manager: { title: 'Design team', count: '12 accounts' },
  user: { title: 'Your account', count: '1 account' },
};
