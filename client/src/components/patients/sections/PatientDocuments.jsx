import React from 'react';
import { Box, Typography, Card, CardContent, Button, Grid, Chip } from '@mui/material';
import { Add as AddIcon, Folder as DocumentsIcon, PictureAsPdf, Image } from '@mui/icons-material';

const PatientDocuments = ({ patient = {} }) => {
  const documents = [
    { id: 1, name: 'Lab Report - Lipid Panel', type: 'pdf', date: '2024-04-24', category: 'Lab Results' },
    { id: 2, name: 'X-Ray - Chest', type: 'image', date: '2024-03-15', category: 'Imaging' },
    { id: 3, name: 'Discharge Summary', type: 'pdf', date: '2024-02-10', category: 'Clinical Notes' }
  ];

  const getDocumentIcon = (type) => {
    switch (type) {
      case 'pdf': return <PictureAsPdf color="error" />;
      case 'image': return <Image color="primary" />;
      default: return <DocumentsIcon />;
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Patient Documents</Typography>
        <Button startIcon={<AddIcon />} variant="contained" color="primary">
          Upload Document
        </Button>
      </Box>

      <Grid container spacing={2}>
        {documents.map((doc) => (
          <Grid item xs={12} md={6} lg={4} key={doc.id}>
            <Card variant="outlined" sx={{ cursor: 'pointer', '&:hover': { boxShadow: 2 } }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  {getDocumentIcon(doc.type)}
                  <Typography variant="subtitle1" sx={{ flex: 1 }}>
                    {doc.name}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Date: {doc.date}
                </Typography>
                <Chip label={doc.category} size="small" variant="outlined" sx={{ mt: 1 }} />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {documents.length === 0 && (
        <Card variant="outlined" sx={{ textAlign: 'center', py: 4 }}>
          <CardContent>
            <DocumentsIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No documents uploaded
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Click "Upload Document" to add the first document
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default PatientDocuments;