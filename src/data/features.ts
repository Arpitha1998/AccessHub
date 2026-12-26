export type FeatureId = 'rbac' | 'users' | 'auth' | 'email' | 'account' | 'hierarchy';

export const features: { id: FeatureId; title: string; text: string; span: number }[] = [
  { id: 'rbac', span: 7, title: 'Role-Based Access Control',
    text: 'Give permissions to roles, then give people roles. Changing someone’s access is one decision, not a checklist.' },
  { id: 'users', span: 5, title: 'User Management',
    text: 'Create, find, update and deactivate accounts from one directory.' },
  { id: 'auth', span: 4, title: 'Secure Authentication',
    text: 'Protected sign-in and sessions, so every request is tied to a known person.' },
  { id: 'email', span: 4, title: 'Email Verification',
    text: 'New accounts confirm their email address before they can get in.' },
  { id: 'account', span: 4, title: 'Account Management',
    text: 'People update their own profile and reset their own password.' },
  { id: 'hierarchy', span: 12, title: 'Hierarchical Permissions',
    text: 'Each level includes the permissions beneath it and can manage only the roles below. Nobody promotes themselves.' },
];
