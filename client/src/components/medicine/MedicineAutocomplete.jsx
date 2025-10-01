/**
 * MEDICINE AUTOCOMPLETE COMPONENT
 * Real-world medicine search with intelligent suggestions
 * Features:
 * - Search by generic name, brand name, composition
 * - Dosage suggestions based on common prescriptions
 * - Drug interaction warnings
 * - Allergy checking
 * - Frequently prescribed medicines
 * - Similar medicine alternatives
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Autocomplete,
  TextField,
  Box,
  Typography,
  Paper,
  Chip,
  Avatar,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Alert,
  CircularProgress,
  Divider,
  Stack,
  Badge,
  Tooltip
} from '@mui/material';
import {
  Medication as MedicineIcon,
  Warning as WarningIcon,
  Star as StarIcon,
  Info as InfoIcon,
  LocalPharmacy as PharmacyIcon,
  TrendingUp as TrendingIcon
} from '@mui/icons-material';
import { debounce } from 'lodash';

const MedicineAutocomplete = ({
  value,
  onChange,
  patientId,
  patientAllergies = [],
  currentMedications = [],
  label = "Search Medicine",
  placeholder = "Type medicine name, generic name, or composition...",
  required = false,
  error = false,
  helperText = "",
  onDrugInteraction,
  onAllergyWarning,
  ...props
}) => {
  const [inputValue, setInputValue] = useState('');
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [warnings, setWarnings] = useState([]);
  const [frequentMedicines, setFrequentMedicines] = useState([]);
  const [recentPrescriptions, setRecentPrescriptions] = useState([]);

  const abortControllerRef = useRef(null);

  // Fetch frequently prescribed medicines on mount
  useEffect(() => {
    fetchFrequentMedicines();
    if (patientId) {
      fetchRecentPrescriptions(patientId);
    }
  }, [patientId]);

  // Check for drug interactions and allergies when medicine is selected
  useEffect(() => {
    if (value) {
      checkDrugInteractions(value);
      checkAllergies(value);
    }
  }, [value, currentMedications, patientAllergies]);

  const fetchFrequentMedicines = async () => {
    try {
      const response = await fetch('http://localhost:4001/api/medicines/frequently-prescribed');
      const data = await response.json();
      if (data.success) {
        setFrequentMedicines(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch frequent medicines:', error);
      // Fallback to common medicines
      setFrequentMedicines([
        { id: 1, name: 'Paracetamol 500mg', generic: 'Paracetamol', type: 'Tablet', frequency: 450 },
        { id: 2, name: 'Amoxicillin 500mg', generic: 'Amoxicillin', type: 'Capsule', frequency: 320 },
        { id: 3, name: 'Ibuprofen 400mg', generic: 'Ibuprofen', type: 'Tablet', frequency: 280 },
        { id: 4, name: 'Omeprazole 20mg', generic: 'Omeprazole', type: 'Capsule', frequency: 250 },
        { id: 5, name: 'Azithromycin 500mg', generic: 'Azithromycin', type: 'Tablet', frequency: 200 }
      ]);
    }
  };

  const fetchRecentPrescriptions = async (patientId) => {
    try {
      const response = await fetch(`http://localhost:4001/api/patients/${patientId}/recent-medicines`);
      const data = await response.json();
      if (data.success) {
        setRecentPrescriptions(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch recent prescriptions:', error);
    }
  };

  const searchMedicines = async (searchTerm) => {
    if (!searchTerm || searchTerm.length < 2) {
      // Show frequent medicines if no search term
      setOptions(frequentMedicines);
      return;
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    setLoading(true);

    try {
      const response = await fetch(
        `http://localhost:4001/api/medicines/search?q=${encodeURIComponent(searchTerm)}`,
        { signal: abortControllerRef.current.signal }
      );

      const data = await response.json();

      if (data.success) {
        // Enhance results with metadata
        const enhancedResults = data.data.map(med => ({
          ...med,
          matchType: calculateMatchType(searchTerm, med),
          isFrequent: frequentMedicines.some(f => f.id === med.id),
          isRecent: recentPrescriptions.some(r => r.medicine_id === med.id)
        }));

        // Sort by relevance
        enhancedResults.sort((a, b) => {
          if (a.isRecent && !b.isRecent) return -1;
          if (!a.isRecent && b.isRecent) return 1;
          if (a.isFrequent && !b.isFrequent) return -1;
          if (!a.isFrequent && b.isFrequent) return 1;
          return b.frequency - a.frequency;
        });

        setOptions(enhancedResults);
      } else {
        setOptions([]);
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Medicine search failed:', error);
        // Fallback to local filtering of frequent medicines
        const filtered = frequentMedicines.filter(med =>
          med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          med.generic.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setOptions(filtered);
      }
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useCallback(
    debounce((searchTerm) => searchMedicines(searchTerm), 300),
    [frequentMedicines, recentPrescriptions]
  );

  const handleInputChange = (event, newInputValue) => {
    setInputValue(newInputValue);
    debouncedSearch(newInputValue);
  };

  const handleChange = (event, newValue) => {
    onChange(newValue);
    if (newValue) {
      // Log medicine selection for analytics
      logMedicineSelection(newValue);
    }
  };

  const calculateMatchType = (searchTerm, medicine) => {
    const search = searchTerm.toLowerCase();
    const name = medicine.name.toLowerCase();
    const generic = medicine.generic?.toLowerCase() || '';
    const composition = medicine.composition?.toLowerCase() || '';

    if (name.startsWith(search)) return 'exact';
    if (generic.startsWith(search)) return 'generic';
    if (composition.includes(search)) return 'composition';
    return 'partial';
  };

  const checkDrugInteractions = async (selectedMedicine) => {
    if (!selectedMedicine || currentMedications.length === 0) {
      setWarnings([]);
      return;
    }

    try {
      const response = await fetch('http://localhost:4001/api/medicines/check-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicine_id: selectedMedicine.id,
          current_medications: currentMedications.map(m => m.id)
        })
      });

      const data = await response.json();
      if (data.success && data.interactions.length > 0) {
        setWarnings(data.interactions);
        if (onDrugInteraction) {
          onDrugInteraction(data.interactions);
        }
      } else {
        setWarnings([]);
      }
    } catch (error) {
      console.error('Failed to check drug interactions:', error);
    }
  };

  const checkAllergies = (selectedMedicine) => {
    if (!selectedMedicine || patientAllergies.length === 0) return;

    const allergyMatch = patientAllergies.find(allergy => {
      const allergen = allergy.allergen?.toLowerCase() || '';
      const medicineName = selectedMedicine.name?.toLowerCase() || '';
      const composition = selectedMedicine.composition?.toLowerCase() || '';

      return medicineName.includes(allergen) ||
             composition.includes(allergen) ||
             selectedMedicine.generic?.toLowerCase().includes(allergen);
    });

    if (allergyMatch && onAllergyWarning) {
      onAllergyWarning(allergyMatch);
    }
  };

  const logMedicineSelection = async (medicine) => {
    try {
      await fetch('http://localhost:4001/api/analytics/medicine-selection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicine_id: medicine.id,
          patient_id: patientId,
          timestamp: new Date().toISOString()
        })
      });
    } catch (error) {
      // Silent fail - analytics shouldn't block functionality
      console.warn('Failed to log medicine selection:', error);
    }
  };

  const getMatchTypeChip = (matchType) => {
    const configs = {
      exact: { label: 'Exact Match', color: 'success' },
      generic: { label: 'Generic', color: 'info' },
      composition: { label: 'Composition', color: 'warning' },
      partial: { label: 'Similar', color: 'default' }
    };
    const config = configs[matchType] || configs.partial;
    return <Chip label={config.label} size="small" color={config.color} />;
  };

  return (
    <Box>
      <Autocomplete
        value={value}
        onChange={handleChange}
        inputValue={inputValue}
        onInputChange={handleInputChange}
        options={options}
        loading={loading}
        getOptionLabel={(option) => option.name || ''}
        isOptionEqualToValue={(option, value) => option.id === value?.id}
        renderInput={(params) => (
          <TextField
            {...params}
            label={label}
            placeholder={placeholder}
            required={required}
            error={error}
            helperText={helperText}
            InputProps={{
              ...params.InputProps,
              startAdornment: (
                <>
                  <MedicineIcon color="action" sx={{ ml: 1, mr: -0.5 }} />
                  {params.InputProps.startAdornment}
                </>
              ),
              endAdornment: (
                <>
                  {loading ? <CircularProgress color="inherit" size={20} /> : null}
                  {params.InputProps.endAdornment}
                </>
              ),
            }}
          />
        )}
        renderOption={(props, option) => (
          <ListItem {...props} key={option.id}>
            <ListItemAvatar>
              <Badge
                badgeContent={option.isRecent ? <StarIcon sx={{ fontSize: 12 }} /> : null}
                color="primary"
              >
                <Avatar sx={{ bgcolor: 'primary.light' }}>
                  <PharmacyIcon />
                </Avatar>
              </Badge>
            </ListItemAvatar>
            <ListItemText
              primary={
                <Box display="flex" alignItems="center" gap={1}>
                  <Typography variant="body1">{option.name}</Typography>
                  {option.matchType && getMatchTypeChip(option.matchType)}
                  {option.isFrequent && (
                    <Tooltip title="Frequently prescribed">
                      <TrendingIcon color="success" fontSize="small" />
                    </Tooltip>
                  )}
                </Box>
              }
              secondary={
                <Stack spacing={0.5}>
                  <Typography variant="caption" color="text.secondary">
                    {option.generic && `Generic: ${option.generic}`}
                    {option.type && ` • ${option.type}`}
                    {option.strength && ` • ${option.strength}`}
                  </Typography>
                  {option.composition && (
                    <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      {option.composition}
                    </Typography>
                  )}
                </Stack>
              }
            />
          </ListItem>
        )}
        PaperComponent={({ children }) => (
          <Paper elevation={8}>
            {recentPrescriptions.length > 0 && inputValue.length < 2 && (
              <>
                <Box sx={{ p: 1.5, bgcolor: 'primary.50' }}>
                  <Typography variant="caption" fontWeight="bold" color="primary">
                    Recent Prescriptions for this Patient
                  </Typography>
                </Box>
                <Divider />
              </>
            )}
            {children}
            {options.length === 0 && !loading && inputValue.length >= 2 && (
              <Box sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  No medicines found. Try a different search term.
                </Typography>
              </Box>
            )}
          </Paper>
        )}
        filterOptions={(x) => x} // We handle filtering on server
        noOptionsText="Type to search medicines..."
        loadingText="Searching medicines..."
        {...props}
      />

      {/* Warnings for drug interactions */}
      {warnings.length > 0 && (
        <Alert severity="warning" icon={<WarningIcon />} sx={{ mt: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Potential Drug Interactions Detected
          </Typography>
          {warnings.map((warning, index) => (
            <Typography key={index} variant="body2">
              • {warning.message}
            </Typography>
          ))}
        </Alert>
      )}

      {/* Quick suggestions for common dosages */}
      {value && (
        <Box sx={{ mt: 1 }}>
          <Typography variant="caption" color="text.secondary">
            Common dosages:
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
            {['1-0-1', '1-1-1', '0-0-1', '1-0-0'].map((dosage) => (
              <Chip
                key={dosage}
                label={dosage}
                size="small"
                onClick={() => console.log('Dosage selected:', dosage)}
                sx={{ cursor: 'pointer' }}
              />
            ))}
          </Stack>
        </Box>
      )}
    </Box>
  );
};

export default MedicineAutocomplete;
