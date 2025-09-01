import { IconButton, Tooltip, useTheme } from '@mui/material';
import { Brightness4, Brightness7 } from '@mui/icons-material';

export default function ThemeToggle({ mode, toggleMode }) {
  const theme = useTheme();
  return (
    <Tooltip title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}>
      <IconButton 
        onClick={toggleMode} 
        sx={{
          background: mode === 'dark' 
            ? 'rgba(255, 255, 255, 0.1)' 
            : 'rgba(99, 102, 241, 0.1)',
          backdropFilter: 'blur(10px)',
          border: `1px solid ${mode === 'dark' 
            ? 'rgba(255, 255, 255, 0.2)' 
            : 'rgba(99, 102, 241, 0.2)'}`,
          color: mode === 'dark' ? '#fbbf24' : theme.palette.primary.main,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            background: mode === 'dark' 
              ? 'rgba(255, 255, 255, 0.2)' 
              : 'rgba(99, 102, 241, 0.2)',
            transform: 'rotate(180deg)',
          },
        }}
      >
        {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
      </IconButton>
    </Tooltip>
  );
}






