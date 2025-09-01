import { useSnackbar } from 'notistack';

export const useToast = () => {
  const { enqueueSnackbar } = useSnackbar();

  const showToast = {
    success: (message) => {
      enqueueSnackbar(message, {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    },
    error: (message) => {
      enqueueSnackbar(message, {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    },
    warning: (message) => {
      enqueueSnackbar(message, {
        variant: 'warning',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    },
    info: (message) => {
      enqueueSnackbar(message, {
        variant: 'info',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    },
  };

  return {
    ...showToast,
    enqueueSnackbar
  };
};
