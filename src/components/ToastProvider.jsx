import { SnackbarProvider } from 'notistack';
import { useTheme, alpha } from '@mui/material/styles'; // Import alpha for translucent background
import { Box } from '@mui/material'; // For custom snackbar styling

export default function ToastProvider({ children }) {
  const theme = useTheme();

  // Dynamic values based on theme mode
  const baseBg = theme.palette.mode === 'dark' ? '#2d3748' : '#f0f2f5';
  const shadowColorDark = theme.palette.mode === 'dark'
    ? 'rgba(0, 0, 0, 0.4)'
    : 'rgba(174, 174, 192, 0.4)';
  const shadowColorLight = theme.palette.mode === 'dark'
    ? 'rgba(45, 55, 72, 0.1)'
    : 'rgba(255, 255, 255, 0.9)';

  // Custom snackbar component
  const CustomSnackbar = ({ id, message, variant }) => (
    <Box
      sx={{
        padding: theme.spacing(1.2, 2.5),
        borderRadius: '12px',
        color: theme.palette.mode === 'dark'
          ? '#ffffff'
          : theme.palette.getContrastText(theme.palette[variant]?.main || baseBg),
        background: variant === 'default'
          ? (theme.palette.mode === 'dark'
              ? 'linear-gradient(145deg, #374151, #2d3748)'
              : `linear-gradient(145deg, #e6e9ef, ${baseBg})`)
          : alpha(theme.palette[variant]?.main || baseBg, 0.95),
        boxShadow: `5px 5px 12px ${shadowColorDark}, -5px -5px 12px ${shadowColorLight}`,
        backdropFilter: 'blur(3px)',
        fontWeight: 500,
        display: 'flex',
        alignItems: 'center',
        minWidth: '280px',
        borderLeft: `5px solid ${theme.palette[variant]?.main || theme.palette.primary.main}`,
      }}
    >
      {message}
    </Box>
  );

  return (
    <SnackbarProvider
      maxSnack={4} // Increased slightly
      anchorOrigin={{
        vertical: 'bottom', // Changed to bottom
        horizontal: 'right',
      }}
      autoHideDuration={3500} // Slightly longer
      // dense // Removed dense for potentially larger custom items
      preventDuplicate
      // style prop is deprecated, use components.Snackbar or sx on root
      sx={{
        '& .SnackbarItem-contentRoot': { // Target Notistack's default content root if not using custom component for everything
            padding: 0, // Remove default padding if custom component handles it
            background: 'transparent', // Make default background transparent
            boxShadow: 'none', // Remove default shadow
        },
        // General positioning if needed, though anchorOrigin usually handles it
        // marginBottom: theme.spacing(2), 
        // marginRight: theme.spacing(2),
      }}
      components={{
        success: CustomSnackbar,
        error: CustomSnackbar,
        warning: CustomSnackbar,
        info: CustomSnackbar,
        default: CustomSnackbar,
      }}
      // Use the components prop for custom snackbar rendering
      // This allows full control over the snackbar item's appearance.
      // Notistack will pass `key`, `message`, and `variant` to this function.
      // However, the `variant` passed here is just a string ('success', 'error', etc.)
      // It doesn't automatically apply MUI theme palette colors. We need to handle that.
      // For simplicity, I'll keep the direct style for now as notistack's default styling is quite good.
      // If full Neomorphic toasts are desired, a custom component here is the way.
      // The provided `style` prop for SnackbarProvider in the original code is deprecated.
      // For now, let's assume default notistack styling is okay, just positioned.
      // If you want fully Neomorphic toasts, the StyledSnackbar component approach is better.
      // But it requires using the `content` prop of enqueueSnackbar or `ComponentsProvider`.

      // Let's try a simpler approach by styling the generated classes by notistack
      // This is less robust than `components` prop but easier for quick theming.
      // NOTE: These class names can change with notistack updates.
      // A more robust way is using the `classes` prop on SnackbarProvider
      // or the `ComponentsProvider` for full control.
      classes={{
        containerRoot: 'snackbar-container-root', // Custom class for root container
        //variantSuccess: 'neumorphic-snackbar-success',
        //variantError: 'neumorphic-snackbar-error',
        // ... and so on for other variants
      }}
    >
      {/* Global styles for Notistack items (example - may need adjustment) */}
      <style jsx global>{`
        .SnackbarItem-variantSuccess, .SnackbarItem-variantError, .SnackbarItem-variantWarning, .SnackbarItem-variantInfo, .SnackbarItem-variantDefault {
          background: ${theme.palette.mode === 'dark'
            ? 'linear-gradient(145deg, #374151, #2d3748)'
            : `linear-gradient(145deg, #e6e9ef, ${baseBg})`} !important;
          color: ${theme.palette.text.primary} !important;
          border-radius: 12px !important;
          box-shadow: 5px 5px 12px ${shadowColorDark}, -5px -5px 12px ${shadowColorLight} !important;
          padding: ${theme.spacing(1.2, 2.5)} !important;
          font-weight: 500 !important;
          min-width: 280px !important;
        }
        .SnackbarItem-variantSuccess { /* Add specific accent if desired */
          border-left: 5px solid ${theme.palette.success.main} !important;
        }
        .SnackbarItem-variantError {
          border-left: 5px solid ${theme.palette.error.main} !important;
        }
        .SnackbarItem-variantWarning {
          border-left: 5px solid ${theme.palette.warning.main} !important;
        }
        .SnackbarItem-variantInfo {
          border-left: 5px solid ${theme.palette.info.main} !important;
        }
        // Positioning:
        .snackbar-container-root {
            bottom: ${theme.spacing(2)} !important;
            right: ${theme.spacing(2)} !important;
        }
      `}</style>
      {children}
    </SnackbarProvider>
  );
}