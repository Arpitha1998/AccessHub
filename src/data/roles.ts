export type RoleId = 'user' | 'manager' | 'admin' | 'superAdmin';

export interface Role {
  id: RoleId;
  name: string;
  /** Higher rank includes every permission of the ranks below it. */
  rank: number;
  scope: string;
  summary: string;
  color: string;
}

export const roles: Role[] = [
  { id: 'superAdmin', name: 'Super Admin', rank: 4, scope: 'The whole system', color: '#0F1836',
    summary: 'Owns the workspace. Appoints admins and controls system-wide settings.' },
  { id: 'admin', name: 'Admin', rank: 3, scope: 'The organisation', color: '#2534B8',
    summary: 'Creates accounts, assigns roles and keeps the directory in order.' },
  { id: 'manager', name: 'Manager', rank: 2, scope: 'Their team', color: '#5668EE',
    summary: 'Sees their team members and can activate or pause their accounts.' },
  { id: 'user', name: 'User', rank: 1, scope: 'Their own account', color: '#A9B4FF',
    summary: 'Signs in securely and looks after their own profile and password.' },
];

export const permissions: { label: string; minRank: number }[] = [
  { label: 'View and edit own profile', minRank: 1 },
  { label: 'Change own password', minRank: 1 },
  { label: 'View team members', minRank: 2 },
  { label: 'Activate or deactivate team accounts', minRank: 2 },
  { label: 'Create user accounts', minRank: 3 },
  { label: 'Assign Manager and User roles', minRank: 3 },
  { label: 'Appoint and remove Admins', minRank: 4 },
  { label: 'Change system settings', minRank: 4 },
];
