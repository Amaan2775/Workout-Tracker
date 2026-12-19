import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Icon from './Icon.jsx';
import { MONO } from '../theme/theme.js';

// Page title bar. Sticky on phones so the heading always has a background behind it.
export function PageHeader({ title, subtitle, eyebrow, children }) {
  return (
    <Box component="header" sx={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, mb: 3,
      position: { xs: 'sticky', md: 'static' }, top: 0, zIndex: 1000,
      mx: { xs: -2, md: 0 }, px: { xs: 2, md: 0 }, py: { xs: 1.5, md: 0 }, mt: { xs: -2, md: 0 },
      pt: { xs: 'calc(12px + env(safe-area-inset-top))', md: 0 },
      bgcolor: { xs: 'background.paper', md: 'transparent' },
      borderBottomStyle: 'solid', borderBottomWidth: { xs: 1, md: 0 }, borderColor: 'divider'
    }}>
      <Box sx={{ minWidth: 0 }}>
        {eyebrow && <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO, display: 'block', textTransform: 'uppercase' }}>{eyebrow}</Typography>}
        <Typography variant="h2" component="h1" noWrap>{title}</Typography>
        {subtitle && <Typography variant="body2" color="text.secondary" noWrap>{subtitle}</Typography>}
      </Box>
      {children && <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>{children}</Box>}
    </Box>
  );
}

export function SectionTitle({ icon, children }) {
  return (
    <Typography variant="h4" component="h2" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, mt: 4 }}>
      {icon && <Icon name={icon} size={22} />}{children}
    </Typography>
  );
}

// Tonal card used for panels
export function Panel({ title, action, children, sx, ...rest }) {
  return (
    <Card variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderColor: 'divider', ...sx }} {...rest}>
      {(title || action) && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          {title && <Typography variant="h5" component="h3">{title}</Typography>}
          {action}
        </Box>
      )}
      {children}
    </Card>
  );
}

export function Empty({ icon = 'dumbbell', title, text, children }) {
  return (
    <Box sx={{ textAlign: 'center', py: 5, px: 2, color: 'text.secondary' }}>
      <Box sx={{ width: 56, height: 56, borderRadius: 4, bgcolor: 'action.hover', display: 'grid', placeItems: 'center', mx: 'auto', mb: 2 }}>
        <Icon name={icon} size={26} />
      </Box>
      {title && <Typography variant="h5" color="text.primary" sx={{ mb: 0.5 }}>{title}</Typography>}
      {text && <Typography variant="body2" sx={{ mb: children ? 2 : 0 }}>{text}</Typography>}
      {children}
    </Box>
  );
}
