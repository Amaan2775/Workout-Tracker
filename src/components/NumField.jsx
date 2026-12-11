import TextField from '@mui/material/TextField';
import { MONO } from '../theme/theme.js';

// Compact numeric input. Pass `value` for controlled use or `defaultValue` for uncontrolled.
export default function NumField({ label, min, max, step, center = true, sx, inputProps, ...rest }) {
  return (
    <TextField type="number" size="small" label={label}
      slotProps={{
        htmlInput: { min, max, step, inputMode: 'decimal', 'aria-label': rest['aria-label'] || label, style: { textAlign: center ? 'center' : 'left', fontFamily: MONO }, ...inputProps }
      }}
      sx={sx} {...rest} />
  );
}
