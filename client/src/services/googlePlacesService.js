/**
 * Google Places API service for address autocomplete
 */

class GooglePlacesService {
  constructor() {
    this.isLoaded = false;
    this.placesService = null;
    this.autocompleteService = null;
    this.loadPromise = null;
  }

  // Load Google Places API script
  async loadGooglePlacesAPI() {
    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loadPromise = new Promise((resolve, reject) => {
      // Check if already loaded
      if (window.google && window.google.maps && window.google.maps.places) {
        this.initializeServices();
        this.isLoaded = true;
        resolve();
        return;
      }

      // Create script element
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_PLACES_API_KEY}&libraries=places`;
      script.async = true;
      script.defer = true;

      script.onload = () => {
        try {
          this.initializeServices();
          this.isLoaded = true;
          resolve();
        } catch (error) {
          reject(error);
        }
      };

      script.onerror = (error) => {
        reject(new Error('Failed to load Google Places API'));
      };

      document.head.appendChild(script);
    });

    return this.loadPromise;
  }

  // Initialize Google Places services
  initializeServices() {
    if (window.google && window.google.maps && window.google.maps.places) {
      this.autocompleteService = new window.google.maps.places.AutocompleteService();
      this.placesService = new window.google.maps.places.PlacesService(
        document.createElement('div')
      );
    }
  }

  // Get address predictions
  async getAddressPredictions(input, countryCode = 'IN') {
    try {
      if (!this.isLoaded) {
        await this.loadGooglePlacesAPI();
      }

      return new Promise((resolve, reject) => {
        if (!this.autocompleteService) {
          reject(new Error('AutocompleteService not initialized'));
          return;
        }

        const request = {
          input: input,
          componentRestrictions: { country: countryCode.toLowerCase() },
          types: ['address']
        };

        this.autocompleteService.getPlacePredictions(request, (predictions, status) => {
          if (status === window.google.maps.places.PlacesServiceStatus.OK) {
            resolve(predictions || []);
          } else if (status === window.google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
            resolve([]);
          } else {
            reject(new Error(`Places API error: ${status}`));
          }
        });
      });
    } catch (error) {
      console.error('Error getting address predictions:', error);
      return [];
    }
  }

  // Get place details by place ID
  async getPlaceDetails(placeId) {
    try {
      if (!this.isLoaded) {
        await this.loadGooglePlacesAPI();
      }

      return new Promise((resolve, reject) => {
        if (!this.placesService) {
          reject(new Error('PlacesService not initialized'));
          return;
        }

        const request = {
          placeId: placeId,
          fields: [
            'address_components',
            'formatted_address',
            'geometry',
            'name',
            'place_id',
            'types'
          ]
        };

        this.placesService.getDetails(request, (place, status) => {
          if (status === window.google.maps.places.PlacesServiceStatus.OK) {
            resolve(this.parseAddressComponents(place));
          } else {
            reject(new Error(`Places API error: ${status}`));
          }
        });
      });
    } catch (error) {
      console.error('Error getting place details:', error);
      return null;
    }
  }

  // Parse address components into structured data
  parseAddressComponents(place) {
    const addressData = {
      formatted_address: place.formatted_address,
      place_id: place.place_id,
      latitude: place.geometry?.location?.lat?.() || null,
      longitude: place.geometry?.location?.lng?.() || null,
      address_line1: '',
      address_line2: '',
      area: '',
      city: '',
      state: '',
      country: '',
      pincode: '',
      country_code: ''
    };

    // Parse address components
    if (place.address_components) {
      let streetNumber = '';
      let route = '';

      place.address_components.forEach(component => {
        const types = component.types;

        if (types.includes('street_number')) {
          streetNumber = component.long_name;
        } else if (types.includes('route')) {
          route = component.long_name;
        } else if (types.includes('sublocality') || types.includes('sublocality_level_1')) {
          addressData.area = component.long_name;
        } else if (types.includes('locality')) {
          addressData.city = component.long_name;
        } else if (types.includes('administrative_area_level_1')) {
          addressData.state = component.long_name;
        } else if (types.includes('country')) {
          addressData.country = component.long_name;
          addressData.country_code = component.short_name;
        } else if (types.includes('postal_code')) {
          addressData.pincode = component.long_name;
        }
      });

      // Combine street number and route for address line 1
      if (streetNumber && route) {
        addressData.address_line1 = `${streetNumber} ${route}`;
      } else if (route) {
        addressData.address_line1 = route;
      } else if (streetNumber) {
        addressData.address_line1 = streetNumber;
      }
    }

    return addressData;
  }

  // Mock service for development when API key is not available
  async getMockAddressPredictions(input, countryCode = 'IN') {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));

    const mockPredictions = {
      'IN': [
        {
          description: 'Near Ahmedabad Railway Station, Ahmedabad, Gujarat, India',
          place_id: 'mock_place_1',
          structured_formatting: {
            main_text: 'Near Ahmedabad Railway Station',
            secondary_text: 'Ahmedabad, Gujarat, India'
          }
        },
        {
          description: 'Satellite, Ahmedabad, Gujarat, India',
          place_id: 'mock_place_2',
          structured_formatting: {
            main_text: 'Satellite',
            secondary_text: 'Ahmedabad, Gujarat, India'
          }
        },
        {
          description: 'Vastrapur, Ahmedabad, Gujarat, India',
          place_id: 'mock_place_3',
          structured_formatting: {
            main_text: 'Vastrapur',
            secondary_text: 'Ahmedabad, Gujarat, India'
          }
        }
      ],
      'US': [
        {
          description: 'Times Square, New York, NY, USA',
          place_id: 'mock_place_us_1',
          structured_formatting: {
            main_text: 'Times Square',
            secondary_text: 'New York, NY, USA'
          }
        }
      ]
    };

    const countryPredictions = mockPredictions[countryCode] || mockPredictions['IN'];
    return countryPredictions.filter(prediction =>
      prediction.description.toLowerCase().includes(input.toLowerCase())
    );
  }

  // Mock place details for development
  async getMockPlaceDetails(placeId) {
    await new Promise(resolve => setTimeout(resolve, 200));

    const mockPlaceDetails = {
      mock_place_1: {
        formatted_address: 'Near Ahmedabad Railway Station, Kalupur, Ahmedabad, Gujarat 380002, India',
        place_id: 'mock_place_1',
        address_line1: 'Near Railway Station',
        address_line2: 'Kalupur',
        area: 'Kalupur',
        city: 'Ahmedabad',
        state: 'Gujarat',
        country: 'India',
        country_code: 'IN',
        pincode: '380002',
        latitude: 23.0225,
        longitude: 72.5714
      },
      mock_place_2: {
        formatted_address: 'Satellite, Ahmedabad, Gujarat 380015, India',
        place_id: 'mock_place_2',
        address_line1: 'Satellite Road',
        address_line2: '',
        area: 'Satellite',
        city: 'Ahmedabad',
        state: 'Gujarat',
        country: 'India',
        country_code: 'IN',
        pincode: '380015',
        latitude: 23.0258,
        longitude: 72.5194
      },
      mock_place_us_1: {
        formatted_address: 'Times Square, New York, NY 10036, USA',
        place_id: 'mock_place_us_1',
        address_line1: 'Times Square',
        address_line2: '',
        area: 'Midtown',
        city: 'New York',
        state: 'New York',
        country: 'United States',
        country_code: 'US',
        pincode: '10036',
        latitude: 40.7589,
        longitude: -73.9851
      }
    };

    return mockPlaceDetails[placeId] || null;
  }

  // Get address suggestions (uses real API if available, otherwise mock)
  async getAddressSuggestions(input, countryCode = 'IN') {
    if (import.meta.env.VITE_GOOGLE_PLACES_API_KEY && import.meta.env.PROD) {
      return this.getAddressPredictions(input, countryCode);
    } else {
      return this.getMockAddressPredictions(input, countryCode);
    }
  }

  // Get address details (uses real API if available, otherwise mock)
  async getAddressDetails(placeId) {
    if (import.meta.env.VITE_GOOGLE_PLACES_API_KEY && import.meta.env.PROD) {
      return this.getPlaceDetails(placeId);
    } else {
      return this.getMockPlaceDetails(placeId);
    }
  }
}

// Export singleton instance
export default new GooglePlacesService();