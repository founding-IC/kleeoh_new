import React from 'react';
import { Box, Typography, Card, CardContent, List, ListItem, ListItemIcon, ListItemText, Avatar, Divider } from '@mui/material';
import { Timeline as TimelineIcon, LocalHospital, LocalPharmacy, Science } from '@mui/icons-material';

const PatientTimeline = ({ patient = {} }) => {
  const timelineEvents = [
    { date: '2024-03-29', type: 'visit', title: 'Follow-up Visit', description: 'Regular check-up with Dr. Medina', icon: <LocalHospital /> },
    { date: '2024-02-15', type: 'lab', title: 'Lab Results', description: 'HbA1c: 7.2% (Elevated)', icon: <Science /> },
    { date: '2024-01-10', type: 'medication', title: 'Medication Change', description: 'Started Metformin 500mg BID', icon: <LocalPharmacy /> }
  ];

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <TimelineIcon color="primary" />
        Patient Health Timeline
      </Typography>

      <Card>
        <CardContent>
          <List>
            {timelineEvents.map((event, index) => (
              <React.Fragment key={index}>
                <ListItem alignItems="flex-start">
                  <ListItemIcon>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
                      {event.icon}
                    </Avatar>
                  </ListItemIcon>
                  <ListItemText
                    primary={event.title}
                    secondary={
                      <React.Fragment>
                        <Typography variant="caption" color="text.secondary" display="block">
                          {event.date}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {event.description}
                        </Typography>
                      </React.Fragment>
                    }
                  />
                </ListItem>
                {index < timelineEvents.length - 1 && <Divider variant="inset" component="li" />}
              </React.Fragment>
            ))}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PatientTimeline;