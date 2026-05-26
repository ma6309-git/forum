import React from 'react';
import { Snackbar, Alert, Slide } from '@mui/material';

const AlertMessage = ({ open, message, severity, handleClose }) => {
  return (
    <Snackbar 
      open={open} 
      autoHideDuration={3000} 
      onClose={handleClose}
      // מיקום: מרכז למעלה
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      TransitionComponent={(props) => <Slide {...props} direction="down" />}
    >
      <Alert 
        onClose={handleClose} 
        severity={severity} 
        variant="filled" 
        sx={{ 
            width: '100%', 
            borderRadius: 3, 
            fontWeight: 'bold',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)' 
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};

export default AlertMessage;