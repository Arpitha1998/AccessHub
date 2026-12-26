import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import CheckRounded from '@mui/icons-material/CheckRounded';
import LockOutlined from '@mui/icons-material/LockOutlined';
import { useState } from 'react';
import { menu, people, views } from '../../../data/preview';
import { permissions, roles, type RoleId } from '../../../data/roles';
import { fonts, palette, radius } from '../../../theme/tokens';

/** Interactive hero preview: the same screen, as seen by each role. */
export function AccessConsole() {
  const [roleId, setRoleId] = useState<RoleId>('admin');
  const role = roles.find((r) => r.id === roleId)!;
  const view = views[roleId];
  const allowed = permissions.filter((p) => p.minRank <= role.rank).length;

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}>
        <Typography variant="body2" sx={{ mr: 1, color: 'text.secondary' }}>Preview the dashboard as</Typography>
        <Box role="group" aria-label="Preview as role" sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, p: 0.5, bgcolor: '#fff', border: '1px solid', borderColor: 'divider', borderRadius: `${radius.control + 4}px` }}>
          {roles.map((r) => (
            <ButtonBase key={r.id} aria-pressed={r.id === roleId} onClick={() => setRoleId(r.id)}
              sx={{
                px: 1.75, py: 0.9, borderRadius: `${radius.control}px`, font: 'inherit', fontSize: '0.875rem', fontWeight: 600,
                color: r.id === roleId ? '#fff' : palette.slate, bgcolor: r.id === roleId ? palette.ink : 'transparent',
                transition: 'background-color .2s, color .2s',
                '&:hover': { bgcolor: r.id === roleId ? palette.ink : palette.mist },
                '&.Mui-focusVisible': { outline: `3px solid ${palette.cobalt}` },
              }}>
              {r.name}
            </ButtonBase>
          ))}
        </Box>
      </Stack>

      <Box sx={{ bgcolor: '#fff', borderRadius: `${radius.frame}px`, border: '1px solid', borderColor: 'divider', boxShadow: '0 40px 80px -40px rgba(15,24,54,.35)', overflow: 'hidden', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '220px 1fr', lg: '220px 1fr 280px' } }}>
        <Box sx={{ display: { xs: 'none', md: 'block' }, bgcolor: palette.ink, color: '#fff', p: 2 }}>
          <Typography sx={{ fontFamily: fonts.display, fontWeight: 650, px: 1.25, py: 1 }}>AccessHub</Typography>
          {menu.map((item) => {
            const open = item.minRank <= role.rank;
            return (
              <Stack key={item.label} direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', px: 1.25, py: 1, mt: 0.5, borderRadius: 2, color: open ? '#fff' : '#8089AD', bgcolor: item.label === 'My profile' && roleId === 'user' ? palette.inkRaised : 'transparent', transition: 'color .25s' }}>
                <Typography variant="body2">{item.label}</Typography>
                {!open && <LockOutlined sx={{ fontSize: 15 }} titleAccess="Locked for this role" />}
              </Stack>
            );
          })}
        </Box>

        <Box sx={{ p: { xs: 2, sm: 3 }, minWidth: 0 }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 2, mb: 2 }}>
            <Typography sx={{ fontWeight: 650 }}>{view.title}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }} aria-live="polite">{view.count}</Typography>
          </Stack>
          {people.map((p) => {
            const visible = p.minRank <= role.rank;
            return (
              <Stack key={p.name} direction="row" aria-hidden={!visible} sx={{ alignItems: 'center', gap: 1.5, height: 56, borderTop: '1px solid', borderColor: 'divider' }}>
                {visible ? (
                  <>
                    <Box sx={{ width: 32, height: 32, flexShrink: 0, borderRadius: '50%', bgcolor: palette.cobaltSoft, color: palette.cobaltDark, display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 700 }}>
                      {p.name.split(' ').map((n) => n[0]).join('')}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>{p.name}</Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>{p.role}</Typography>
                    </Box>
                    <Box sx={{ fontSize: 12, fontWeight: 600, px: 1, py: 0.25, borderRadius: 5, bgcolor: p.active ? palette.grantedSoft : palette.mist, color: p.active ? palette.granted : palette.slate }}>
                      {p.active ? 'Active' : 'Paused'}
                    </Box>
                  </>
                ) : (
                  <>
                    <Box sx={{ width: 32, height: 32, borderRadius: '50%', bgcolor: palette.mist, display: 'grid', placeItems: 'center' }}>
                      <LockOutlined sx={{ fontSize: 15, color: '#8089AD' }} />
                    </Box>
                    <Box sx={{ height: 8, width: '42%', borderRadius: 4, bgcolor: palette.mist }} />
                  </>
                )}
              </Stack>
            );
          })}
        </Box>

        <Box sx={{ gridColumn: { md: '1 / -1', lg: 'auto' }, p: { xs: 2, sm: 3 }, bgcolor: palette.mist, borderLeft: { lg: '1px solid' }, borderTop: { xs: '1px solid', lg: 'none' }, borderColor: { xs: 'divider', lg: 'divider' } }}>
          <Typography sx={{ fontWeight: 650 }}>What {role.name} can do</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>{allowed} of {permissions.length} permissions</Typography>
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', columnGap: 3, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: '1fr' } }}>
            {permissions.map((p) => {
              const open = p.minRank <= role.rank;
              return (
                <Stack component="li" key={p.label} direction="row" sx={{ gap: 1, py: 0.6, alignItems: 'center', color: open ? palette.ink : palette.slate }}>
                  {open
                    ? <CheckRounded sx={{ fontSize: 17, color: palette.granted }} titleAccess="Allowed" />
                    : <LockOutlined sx={{ fontSize: 17, color: '#8089AD' }} titleAccess="Not allowed" />}
                  <Typography variant="body2" sx={{ fontSize: '0.83rem', opacity: open ? 1 : 0.8 }}>{p.label}</Typography>
                </Stack>
              );
            })}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
