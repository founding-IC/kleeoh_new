import React, { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Snackbar,
  Alert,
  AlertTitle,
  Slide,
  IconButton
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import {
  selectNotifications,
  removeNotification
} from '../../store/slices/notificationSlice';

const SlideTransition = (props) => {
  return <Slide {...props} direction="left" />;
};

const NotificationProvider = () => {
  const dispatch = useDispatch();
  const notifications = useSelector(selectNotifications);
  const timeoutRefs = useRef(new Map());

  // Auto-remove notifications
  useEffect(() => {
    // Clean up timeouts for notifications that no longer exist
    const currentNotificationIds = new Set(notifications.map(n => n.id));
    timeoutRefs.current.forEach((timeoutId, notificationId) => {
      if (!currentNotificationIds.has(notificationId)) {
        clearTimeout(timeoutId);
        timeoutRefs.current.delete(notificationId);
      }
    });

    // Set up timeouts for new notifications
    notifications.forEach((notification) => {
      if (notification.autoHide && !timeoutRefs.current.has(notification.id)) {
        const timeoutId = setTimeout(() => {
          dispatch(removeNotification(notification.id));
          timeoutRefs.current.delete(notification.id);
        }, notification.duration || 5000);

        // Store timeout ID in ref to prevent multiple timeouts
        timeoutRefs.current.set(notification.id, timeoutId);
      }
    });

    return () => {
      // Clear all timeouts when component unmounts or notifications change
      timeoutRefs.current.forEach((timeoutId) => {
        clearTimeout(timeoutId);
      });
      timeoutRefs.current.clear();
    };
  }, [notifications, dispatch]);

  const handleClose = (notificationId) => {
    // Clear timeout if it exists
    const timeoutId = timeoutRefs.current.get(notificationId);
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutRefs.current.delete(notificationId);
    }
    
    dispatch(removeNotification(notificationId));
  };

  return (
    <>
      {notifications.map((notification, index) => (
        <Snackbar
          key={notification.id}
          open={true}
          TransitionComponent={SlideTransition}
          anchorOrigin={{
            vertical: 'top',
            horizontal: 'right'
          }}
          sx={{
            top: `${80 + index * 70}px !important`,
            zIndex: 1400 + index
          }}
        >
          <Alert
            severity={notification.type}
            variant="filled"
            action={
              <IconButton
                size="small"
                aria-label="close"
                color="inherit"
                onClick={() => handleClose(notification.id)}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            }
            sx={{
              minWidth: '300px',
              borderRadius: 2,
              boxShadow: 3
            }}
          >
            {notification.title && (
              <AlertTitle>{notification.title}</AlertTitle>
            )}
            {notification.message}
          </Alert>
        </Snackbar>
      ))}
    </>
  );
};

export default NotificationProvider;