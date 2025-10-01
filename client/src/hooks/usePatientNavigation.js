/**
 * usePatientNavigation Hook for Kleeoh Enterprise Medical Platform
 * Provides consistent patient navigation functionality across all pages
 */

import { useNavigate } from 'react-router-dom';

export const usePatientNavigation = () => {
  const navigate = useNavigate();

  const navigateToPatient = (patientData) => {
    // Extract patient ID from various possible formats
    let patientId = null;

    if (typeof patientData === 'string') {
      patientId = patientData;
    } else if (patientData?.uhid) {
      patientId = patientData.uhid;
    } else if (patientData?.patientId) {
      patientId = patientData.patientId;
    } else if (patientData?.id) {
      patientId = patientData.id;
    } else if (patientData?.patient_id) {
      patientId = patientData.patient_id;
    }

    if (patientId) {
      navigate(`/patients/${patientId}`);
    } else {
      console.warn('Could not extract patient ID from:', patientData);
    }
  };

  const getPatientClickHandler = (patientData) => {
    return () => navigateToPatient(patientData);
  };

  const getClickableRowProps = (patientData, additionalSx = {}) => {
    return {
      onClick: getPatientClickHandler(patientData),
      sx: {
        cursor: 'pointer',
        '&:hover': {
          backgroundColor: 'action.hover'
        },
        ...additionalSx
      }
    };
  };

  return {
    navigateToPatient,
    getPatientClickHandler,
    getClickableRowProps
  };
};

export default usePatientNavigation;