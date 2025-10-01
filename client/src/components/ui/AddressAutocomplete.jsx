import React, { useState, useEffect, useCallback } from 'react';
import {
  Autocomplete,
  TextField,
  Box,
  Typography,
  CircularProgress,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  MyLocation as MyLocationIcon,
  Clear as ClearIcon
} from '@mui/icons-material';
import { debounce } from 'lodash';
import googlePlacesService from '../../services/googlePlacesService';

const AddressAutocomplete = ({
  label = "Address",
  placeholder = "Start typing your address...",
  value = "",
  onChange,
  onAddressSelect,
  countryCode = 'IN',
  required = false,
  error = false,
  helperText = "",
  disabled = false,
  showCurrentLocation = true,
  fullWidth = true,
  ...props
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentLocationLoading, setCurrentLocationLoading] = useState(false);

  // Debounced function to fetch address suggestions
  const debouncedGetSuggestions = useCallback(
    debounce(async (input, countryCode) => {
      if (!input || input.length < 3) {
        setSuggestions([]);
        setLoading(false);
        return;
      }

      try {
        const predictions = await googlePlacesService.getAddressSuggestions(input, countryCode);
        setSuggestions(predictions);
      } catch (error) {
        console.error('Error fetching address suggestions:', error);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );

  // Handle input change
  const handleInputChange = (event, newInputValue) => {
    setInputValue(newInputValue);
    onChange?.(newInputValue);

    if (newInputValue && newInputValue.length >= 3) {
      setLoading(true);
      debouncedGetSuggestions(newInputValue, countryCode);
    } else {
      setSuggestions([]);
      setLoading(false);
    }
  };

  // Handle address selection
  const handleAddressSelect = async (event, suggestion) => {
    if (!suggestion) return;

    setLoading(true);
    try {
      const addressDetails = await googlePlacesService.getAddressDetails(suggestion.place_id);
      if (addressDetails) {
        setInputValue(addressDetails.formatted_address);
        onChange?.(addressDetails.formatted_address);
        onAddressSelect?.(addressDetails);
      }
    } catch (error) {
      console.error('Error getting address details:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get current location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      return;
    }

    setCurrentLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          // Use reverse geocoding to get address from coordinates
          // This is a simplified implementation - in production, you'd use Google's Geocoding API
          const mockAddress = {
            formatted_address: `Current Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
            address_line1: 'Current Location',
            latitude,
            longitude,
            city: 'Detected City',
            state: 'Detected State',
            country: countryCode === 'IN' ? 'India' : 'Country',
            country_code: countryCode,
            pincode: ''
          };

          setInputValue(mockAddress.formatted_address);
          onChange?.(mockAddress.formatted_address);
          onAddressSelect?.(mockAddress);
        } catch (error) {
          console.error('Error getting current location address:', error);
          alert('Failed to get current location address');
        } finally {
          setCurrentLocationLoading(false);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        let message = 'Failed to get current location. ';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message += 'Permission denied.';
            break;
          case error.POSITION_UNAVAILABLE:
            message += 'Position unavailable.';
            break;
          case error.TIMEOUT:
            message += 'Request timeout.';
            break;
          default:
            message += 'Unknown error.';
            break;
        }
        alert(message);
        setCurrentLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  };

  // Clear input
  const clearInput = () => {
    setInputValue('');
    onChange?.('');
    onAddressSelect?.(null);
    setSuggestions([]);
  };

  // Update input value when prop changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  return (
    <Autocomplete
      fullWidth={fullWidth}
      options={suggestions}
      getOptionLabel={(option) => option.description || ''}
      renderOption={(props, option) => (
        <Box component="li" {...props}>
          <LocationIcon sx={{ color: 'text.secondary', mr: 1 }} />
          <Box>
            <Typography variant="body2">
              {option.structured_formatting?.main_text || option.description}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {option.structured_formatting?.secondary_text}
            </Typography>
          </Box>
        </Box>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          required={required}
          error={error}
          helperText={helperText}
          disabled={disabled}
          InputProps={{
            ...params.InputProps,
            startAdornment: (
              <LocationIcon sx={{ color: 'text.secondary', mr: 1 }} />
            ),
            endAdornment: (
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {loading && <CircularProgress size={20} sx={{ mr: 1 }} />}

                {showCurrentLocation && (
                  <Tooltip title="Use current location">
                    <IconButton
                      size="small"
                      onClick={getCurrentLocation}
                      disabled={disabled || currentLocationLoading}
                      sx={{ mr: 0.5 }}
                    >
                      {currentLocationLoading ? (
                        <CircularProgress size={16} />
                      ) : (
                        <MyLocationIcon fontSize="small" />
                      )}
                    </IconButton>
                  </Tooltip>
                )}

                {inputValue && (
                  <Tooltip title="Clear">
                    <IconButton
                      size="small"
                      onClick={clearInput}
                      disabled={disabled}
                    >
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}

                {params.InputProps.endAdornment}
              </Box>
            )
          }}
          {...props}
        />
      )}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      onChange={handleAddressSelect}
      loading={loading}
      noOptionsText={
        inputValue.length < 3
          ? "Type at least 3 characters to search"
          : "No addresses found"
      }
      filterOptions={(x) => x} // Don't filter, we handle this on the server
      disabled={disabled}
    />
  );
};

export default AddressAutocomplete;