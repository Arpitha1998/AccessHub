import { Box, Paper, Stack, Typography } from '@mui/material';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import AdminPanelSettingsOutlined from '@mui/icons-material/AdminPanelSettingsOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import LockOutlined from '@mui/icons-material/LockOutlined';
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined';
import MarkEmailReadOutlined from '@mui/icons-material/MarkEmailReadOutlined';
import type { FeatureId } from '../../../data/features';
import { palette, radius } from '../../../theme/tokens';
import { FeatureVisual } from './FeatureVisual';

const icons = {
  rbac: AdminPanelSettingsOutlined, users: GroupOutlined, auth: LockOutlined,
  email: MarkEmailReadOutlined, account: ManageAccountsOutlined, hierarchy: AccountTreeOutlined,
};

interface Props { id: FeatureId; title: string; text: string; span: number }

export function FeatureCard({ id, title, text, span }: Props) {
  const Icon = icons[id];
  const wide = span === 12;
  return (
    <Paper component="article" variant="outlined"
      sx={{
        gridColumn: { xs: '1 / -1', sm: wide || id === 'account' ? '1 / -1' : 'span 6', md: `span ${span}` },
        borderRadius: `${radius.panel}px`, overflow: 'hidden', display: 'flex', flexDirection: { xs: 'column', md: wide ? 'row' : 'column' },
        transition: 'border-color .2s, box-shadow .2s',
        '&:hover': { borderColor: palette.periwinkle, boxShadow: '0 18px 40px -24px rgba(51,71,224,.45)' },
      }}>
      <Box sx={{ p: { xs: 3, md: 3.5 }, flex: wide ? 1 : 'none' , alignSelf: wide ? 'center' : 'stretch' }}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          <Icon sx={{ color: palette.cobalt }} />
          <Typography variant="h3">{title}</Typography>
        </Stack>
        <Typography sx={{ color: 'text.secondary', maxWidth: 480 }}>{text}</Typography>
      </Box>
      <Box sx={{ mt: 'auto', flex: wide ? 1 : 'none', bgcolor: palette.mist, p: { xs: 3, md: 3.5 }, minHeight: wide ? 0 : 176, display: 'flex', alignItems: 'center' }}>
        <FeatureVisual id={id} />
      </Box>
    </Paper>
  );
}
