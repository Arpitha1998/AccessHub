import { Box, Stack } from '@mui/material';
import CheckRounded from '@mui/icons-material/CheckRounded';
import type { ReactNode } from 'react';
import type { FeatureId } from '../../../data/features';
import { roles } from '../../../data/roles';
import { palette } from '../../../theme/tokens';

const Row = ({ children }: { children: ReactNode }) => (
  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', bgcolor: '#fff', border: `1px solid ${palette.line}`, borderRadius: 2, px: 1.5, py: 1, fontSize: 13, fontWeight: 500 }}>
    {children}
  </Stack>
);

const Pill = ({ children, on = true }: { children: ReactNode; on?: boolean }) => (
  <Box component="span" sx={{ fontSize: 12, fontWeight: 600, px: 1, borderRadius: 5, bgcolor: on ? palette.grantedSoft : palette.mist, color: on ? palette.granted : palette.slate }}>
    {children}
  </Box>
);

const Switch = ({ on }: { on: boolean }) => (
  <Box sx={{ width: 30, height: 17, borderRadius: 9, bgcolor: on ? palette.cobalt : '#C5CBDD', p: '2px', display: 'flex', justifyContent: on ? 'flex-end' : 'flex-start' }}>
    <Box sx={{ width: 13, height: 13, borderRadius: '50%', bgcolor: '#fff' }} />
  </Box>
);

const visuals: Record<FeatureId, ReactNode> = {
  rbac: (
    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr repeat(3, 64px)', rowGap: 1.25, alignItems: 'center', fontSize: 13, justifyItems: 'center' }}>
      {['', 'Admin', 'Manager', 'User'].map((h) => <Box key={h} sx={{ fontWeight: 700 }}>{h}</Box>)}
      {([['Edit profile', 3], ['View team', 2], ['Assign roles', 1]] as const).flatMap(([label, n]) => [
        <Box key={label} sx={{ justifySelf: 'start' }}>{label}</Box>,
        ...[0, 1, 2].map((i) => i < n
          ? <CheckRounded key={label + i} sx={{ fontSize: 20, color: palette.granted }} />
          : <Box key={label + i} sx={{ width: 10, height: 2, bgcolor: '#C5CBDD' }} />),
      ])}
    </Box>
  ),
  users: (
    <Stack sx={{ gap: 1 }}>
      <Row>Priya Nair<Pill>Active</Pill></Row>
      <Row>Mei Tanaka<Pill on={false}>Paused</Pill></Row>
      <Row>Arjun Rao<Pill on={false}>Invited</Pill></Row>
    </Stack>
  ),
  auth: (
    <Stack sx={{ gap: 1 }}>
      <Row>Password<Box component="span" sx={{ letterSpacing: 3 }}>••••••••</Box></Row>
      <Row>Session<Pill>Protected</Pill></Row>
    </Stack>
  ),
  email: (
    <Stack sx={{ gap: 1 }}>
      <Row>priya@company.com<Pill>Verified</Pill></Row>
      <Row>arjun@company.com<Pill on={false}>Pending</Pill></Row>
    </Stack>
  ),
  account: (
    <Stack sx={{ gap: 1 }}>
      <Row>Account active<Switch on /></Row>
      <Row>Email notices<Switch on={false} /></Row>
    </Stack>
  ),
  hierarchy: (
    <Stack sx={{ alignItems: 'center', gap: 0.75 }}>
      {roles.map((r, i) => (
        <Box key={r.id} sx={{ width: `${55 + i * 15}%`, textAlign: 'center', py: 0.9, borderRadius: 2, bgcolor: r.color, color: r.rank === 1 ? palette.ink : '#fff', fontSize: 13, fontWeight: 600 }}>
          {r.name}
        </Box>
      ))}
    </Stack>
  ),
};

/** Decorative illustration; the card text carries the meaning. */
export function FeatureVisual({ id }: { id: FeatureId }) {
  return <Box aria-hidden sx={{ width: '100%' }}>{visuals[id]}</Box>;
}
