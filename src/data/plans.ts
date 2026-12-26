export type Billing = 'monthly' | 'yearly';

export interface Plan {
  id: 'starter' | 'team' | 'enterprise';
  name: string;
  audience: string;
  /** Price in INR per month; null means quoted individually. Sample values: confirm before launch. */
  price: Record<Billing, number> | null;
  includes: string[];
  cta: string;
  featured?: boolean;
}

export const plans: Plan[] = [
  { id: 'starter', name: 'Starter', audience: 'For small teams getting organised.',
    price: { monthly: 0, yearly: 0 }, cta: 'Start free',
    includes: ['Up to 10 accounts', 'Admin and User roles', 'Email verification', 'Self-service password reset'] },
  { id: 'team', name: 'Team', audience: 'For growing companies with managers and departments.',
    price: { monthly: 1999, yearly: 1599 }, cta: 'Choose Team', featured: true,
    includes: ['Up to 100 accounts', 'All four roles', 'Hierarchical permissions', 'Team-level management', 'Email support'] },
  { id: 'enterprise', name: 'Enterprise', audience: 'For larger organisations with their own requirements.',
    price: null, cta: 'Talk to sales',
    includes: ['Unlimited accounts', 'Everything in Team', 'Guided onboarding', 'Priority support'] },
];
