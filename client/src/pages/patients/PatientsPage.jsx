import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSelector } from 'react-redux';
import Layout from '../../components/layout/Layout';
import PatientRegistration from '../../components/patients/PatientRegistration';
import PatientList from '../../components/patients/PatientList';
import PatientProfile from '../../components/patients/PatientProfile';
import PatientSearch from '../../components/patients/PatientSearch';
import MedicalRecords from '../../components/patients/MedicalRecords';
import PatientComparison from '../../components/patients/PatientComparison';
import PatientPhotos from '../../components/patients/PatientPhotos';
import QRCodeManagement from '../../components/patients/QRCodeManagement';
import LoadingScreen from '../../components/ui/LoadingScreen';
import { selectFeatureFlags } from '../../store/slices/authSlice';

const PatientsPage = () => {
  const [currentView, setCurrentView] = useState('list'); // list, register, profile, search, records, comparison, photos, qr
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [comparePatients, setComparePatients] = useState([]);

  const featureFlags = useSelector(selectFeatureFlags);
  const { loading } = useSelector((state) => state.auth);

  // Check feature flag access
  const hasPatientAccess = featureFlags['CORE_PATIENTS_PAGE'];
  const hasPhotoUpload = featureFlags['PATIENT_PHOTO_UPLOAD'];
  const hasQRGeneration = featureFlags['QR_HEALTH_RECORDS_GENERATION'];
  const hasAdvancedStats = featureFlags['PATIENT_ADVANCED_STATS'];

  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setCurrentView('profile');
  };

  const handleNewPatient = () => {
    setSelectedPatient(null);
    setCurrentView('register');
  };

  const handleEditPatient = (patient) => {
    setSelectedPatient(patient);
    setCurrentView('register');
  };

  const handleViewRecords = (patient) => {
    setSelectedPatient(patient);
    setCurrentView('records');
  };

  const handleAddToComparison = (patient) => {
    if (comparePatients.length < 4 && !comparePatients.find(p => p.id === patient.id)) {
      setComparePatients([...comparePatients, patient]);
    }
  };

  const handleRemoveFromComparison = (patientId) => {
    setComparePatients(comparePatients.filter(p => p.id !== patientId));
  };

  const handleViewComparison = () => {
    if (comparePatients.length >= 2) {
      setCurrentView('comparison');
    }
  };

  const renderNavigation = () => (
    <div className="patients-navigation">
      <div className="nav-buttons">
        <button
          className={`nav-btn ${currentView === 'list' ? 'active' : ''}`}
          onClick={() => setCurrentView('list')}
        >
          📋 Patient List
        </button>
        <button
          className={`nav-btn ${currentView === 'register' ? 'active' : ''}`}
          onClick={handleNewPatient}
        >
          ➕ New Patient
        </button>
        <button
          className={`nav-btn ${currentView === 'search' ? 'active' : ''}`}
          onClick={() => setCurrentView('search')}
        >
          🔍 Advanced Search
        </button>
        {hasAdvancedStats && (
          <button
            className={`nav-btn ${currentView === 'comparison' ? 'active' : ''}`}
            onClick={() => setCurrentView('comparison')}
            disabled={comparePatients.length < 2}
          >
            📊 Compare ({comparePatients.length})
          </button>
        )}
        {hasPhotoUpload && (
          <button
            className={`nav-btn ${currentView === 'photos' ? 'active' : ''}`}
            onClick={() => setCurrentView('photos')}
          >
            📷 Photo Management
          </button>
        )}
        {hasQRGeneration && (
          <button
            className={`nav-btn ${currentView === 'qr' ? 'active' : ''}`}
            onClick={() => setCurrentView('qr')}
          >
            📱 QR Codes
          </button>
        )}
      </div>

      {comparePatients.length > 0 && (
        <div className="comparison-summary">
          <span>Selected for comparison: {comparePatients.length}/4</span>
          <button
            className="btn-secondary"
            onClick={() => setComparePatients([])}
          >
            Clear All
          </button>
          {comparePatients.length >= 2 && (
            <button
              className="btn-primary"
              onClick={handleViewComparison}
            >
              Compare Now
            </button>
          )}
        </div>
      )}
    </div>
  );

  const renderContent = () => {
    switch (currentView) {
      case 'register':
        return (
          <PatientRegistration
            patient={selectedPatient}
            onSave={() => setCurrentView('list')}
            onCancel={() => setCurrentView('list')}
          />
        );

      case 'profile':
        return selectedPatient ? (
          <PatientProfile
            patient={selectedPatient}
            onEdit={() => handleEditPatient(selectedPatient)}
            onViewRecords={() => handleViewRecords(selectedPatient)}
            onBack={() => setCurrentView('list')}
            onAddToComparison={() => handleAddToComparison(selectedPatient)}
          />
        ) : (
          <div className="no-selection">Please select a patient from the list.</div>
        );

      case 'search':
        return (
          <PatientSearch
            onPatientSelect={handlePatientSelect}
            onNewPatient={handleNewPatient}
          />
        );

      case 'records':
        return selectedPatient ? (
          <MedicalRecords
            patient={selectedPatient}
            onBack={() => setCurrentView('profile')}
          />
        ) : (
          <div className="no-selection">Please select a patient first.</div>
        );

      case 'comparison':
        return (
          <PatientComparison
            patients={comparePatients}
            onRemovePatient={handleRemoveFromComparison}
            onBack={() => setCurrentView('list')}
          />
        );

      case 'photos':
        return hasPhotoUpload ? (
          <PatientPhotos
            onBack={() => setCurrentView('list')}
          />
        ) : (
          <div className="upgrade-prompt">
            <h3>Photo Management</h3>
            <p>Upgrade to Professional plan to access patient photo management.</p>
          </div>
        );

      case 'qr':
        return hasQRGeneration ? (
          <QRCodeManagement
            onBack={() => setCurrentView('list')}
          />
        ) : (
          <div className="upgrade-prompt">
            <h3>QR Code Management</h3>
            <p>Upgrade to Professional plan to access QR health records.</p>
          </div>
        );

      case 'list':
      default:
        return (
          <PatientList
            onPatientSelect={handlePatientSelect}
            onNewPatient={handleNewPatient}
            onEditPatient={handleEditPatient}
            onViewRecords={handleViewRecords}
            onAddToComparison={handleAddToComparison}
            comparePatients={comparePatients}
          />
        );
    }
  };

  if (loading) {
    return <LoadingScreen message="Loading patients..." />;
  }

  if (!hasPatientAccess) {
    return (
      <Layout>
        <div className="access-denied">
          <h2>Access Denied</h2>
          <p>You don't have permission to access patient management.</p>
        </div>
      </Layout>
    );
  }

  return (
    <>
      <Helmet>
        <title>Patient Management - Kleeoh HMS</title>
      </Helmet>
      <Layout>
        <div className="patients-page">
          {renderNavigation()}
          <div className="patients-content">
            {renderContent()}
          </div>
        </div>
      </Layout>
    </>
  );
};

export default PatientsPage;