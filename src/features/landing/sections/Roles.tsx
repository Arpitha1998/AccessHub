import { Box, Typography } from '@mui/material';
import CheckRounded from '@mui/icons-material/CheckRounded';
import { Section } from '../../../components/common/Section';
import { permissions, roles } from '../../../data/roles';
import { palette, radius } from '../../../theme/tokens';

const cell = { px: { xs: 0.5, sm: 2 }, py: 1.5, borderBottom: '1px solid rgba(255,255,255,.12)', textAlign: 'center' as const };

export function Roles() {
  return (
    <Section id="roles" tone="ink" title="Four roles, one clear chain of authority"
      intro="Each role can do everything the role below it can, plus a little more. People manage only those beneath them.">
      {/* Staircase: card height follows authority. */}
      <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 2, alignItems: 'end', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' } }}>
        {roles.map((role) => (
          <Box component="li" key={role.id}
            sx={{ bgcolor: palette.inkRaised, borderRadius: `${radius.panel}px`, borderTop: `6px solid ${role.rank === 4 ? '#fff' : role.color}`, p: 3, minHeight: { md: 140 + role.rank * 36 } }}>
            <Typography variant="h3">{role.name}</Typography>
            <Typography variant="body2" sx={{ color: palette.periwinkle, fontWeight: 600, mt: 0.5, mb: 1.5 }}>{role.scope}</Typography>
            <Typography variant="body2" sx={{ color: '#C3CAE6' }}>{role.summary}</Typography>
          </Box>
        ))}
      </Box>

      <Box sx={{ mt: 7 }}>
        <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: { xs: 13, sm: 15 } }}>
          <Box component="caption" sx={{ textAlign: 'left', fontWeight: 600, fontSize: 17, pb: 1.5 }}>Permissions by role</Box>
          <thead>
            <tr>
              <Box component="th" scope="col" sx={{ ...cell, pl: 0, textAlign: 'left' }}>Permission</Box>
              {roles.map((r) => (
                <Box component="th" scope="col" key={r.id} sx={{ ...cell, width: { xs: 48, sm: 130 } }}>
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{r.name}</Box>
                  <Box component="abbr" title={r.name} sx={{ display: { sm: 'none' }, textDecoration: 'none' }}>
                    {({ superAdmin: 'SA', admin: 'Ad', manager: 'Mg', user: 'Us' })[r.id]}
                  </Box>
                </Box>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissions.map((p) => (
              <tr key={p.label}>
                <Box component="th" scope="row" sx={{ ...cell, pl: 0, textAlign: 'left', fontWeight: 400, color: '#DDE1F5' }}>{p.label}</Box>
                {roles.map((r) => (
                  <Box component="td" key={r.id} sx={cell}>
                    {r.rank >= p.minRank
                      ? <CheckRounded sx={{ fontSize: 20, color: '#5FD6B4', verticalAlign: 'middle' }} titleAccess="Allowed" />
                      : <Box component="span" role="img" aria-label="Not allowed" sx={{ display: 'inline-block', width: 10, height: 2, bgcolor: '#56618C', verticalAlign: 'middle' }} />}
                  </Box>
                ))}
              </tr>
            ))}
          </tbody>
        </Box>
      </Box>
    </Section>
  );
}
