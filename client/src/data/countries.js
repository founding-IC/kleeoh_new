/**
 * Countries, States, and Cities data for global address support
 */

export const COUNTRIES = [
  { code: 'IN', name: 'India', currency: 'INR' },
  { code: 'US', name: 'United States', currency: 'USD' },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP' },
  { code: 'CA', name: 'Canada', currency: 'CAD' },
  { code: 'AU', name: 'Australia', currency: 'AUD' },
  { code: 'AE', name: 'United Arab Emirates', currency: 'AED' },
  { code: 'SA', name: 'Saudi Arabia', currency: 'SAR' },
  { code: 'BD', name: 'Bangladesh', currency: 'BDT' },
  { code: 'LK', name: 'Sri Lanka', currency: 'LKR' },
  { code: 'NP', name: 'Nepal', currency: 'NPR' },
  { code: 'PK', name: 'Pakistan', currency: 'PKR' },
  { code: 'SG', name: 'Singapore', currency: 'SGD' },
  { code: 'MY', name: 'Malaysia', currency: 'MYR' },
  { code: 'DE', name: 'Germany', currency: 'EUR' },
  { code: 'FR', name: 'France', currency: 'EUR' }
];

export const STATES_BY_COUNTRY = {
  'IN': [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
    'Delhi',
    'Chandigarh',
    'Puducherry'
  ],
  'US': [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
    'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho',
    'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana',
    'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
    'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
    'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
    'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
    'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
    'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
    'West Virginia', 'Wisconsin', 'Wyoming'
  ],
  'GB': [
    'England', 'Scotland', 'Wales', 'Northern Ireland'
  ],
  'CA': [
    'Alberta', 'British Columbia', 'Manitoba', 'New Brunswick',
    'Newfoundland and Labrador', 'Northwest Territories', 'Nova Scotia',
    'Nunavut', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan',
    'Yukon'
  ],
  'AU': [
    'Australian Capital Territory', 'New South Wales', 'Northern Territory',
    'Queensland', 'South Australia', 'Tasmania', 'Victoria', 'Western Australia'
  ],
  'AE': [
    'Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain',
    'Ras Al Khaimah', 'Fujairah'
  ]
};

export const MAJOR_CITIES_BY_STATE = {
  // India
  'Gujarat': [
    'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar', 'Bhavnagar',
    'Jamnagar', 'Junagadh', 'Anand', 'Vapi', 'Bharuch', 'Mehsana', 'Morbi'
  ],
  'Maharashtra': [
    'Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur',
    'Amravati', 'Kolhapur', 'Sangli', 'Nanded', 'Akola', 'Latur'
  ],
  'Karnataka': [
    'Bangalore', 'Mysore', 'Hubli', 'Dharwad', 'Mangalore', 'Belgaum',
    'Gulbarga', 'Davanagere', 'Bellary', 'Bijapur', 'Shimoga', 'Tumkur'
  ],
  'Tamil Nadu': [
    'Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Salem', 'Tirunelveli',
    'Erode', 'Vellore', 'Thoothukudi', 'Tiruppur', 'Kanchipuram', 'Thanjavur'
  ],
  'Delhi': [
    'New Delhi', 'Delhi', 'North Delhi', 'South Delhi', 'East Delhi',
    'West Delhi', 'Central Delhi', 'Gurgaon', 'Noida', 'Faridabad'
  ],
  'West Bengal': [
    'Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Malda',
    'Bardhaman', 'Kharagpur', 'Haldia', 'Krishnanagar'
  ],

  // US States
  'California': [
    'Los Angeles', 'San Francisco', 'San Diego', 'San Jose', 'Sacramento',
    'Oakland', 'Fresno', 'Long Beach', 'Anaheim', 'Bakersfield'
  ],
  'New York': [
    'New York City', 'Albany', 'Buffalo', 'Rochester', 'Yonkers',
    'Syracuse', 'New Rochelle', 'Mount Vernon', 'Schenectady', 'Utica'
  ],
  'Texas': [
    'Houston', 'Dallas', 'Austin', 'San Antonio', 'Fort Worth',
    'El Paso', 'Arlington', 'Corpus Christi', 'Plano', 'Lubbock'
  ],
  'Florida': [
    'Miami', 'Tampa', 'Orlando', 'Jacksonville', 'St. Petersburg',
    'Hialeah', 'Tallahassee', 'Fort Lauderdale', 'Port St. Lucie', 'Cape Coral'
  ],

  // UAE
  'Dubai': [
    'Dubai City', 'Deira', 'Bur Dubai', 'Dubai Marina', 'Downtown Dubai',
    'Jumeirah', 'Dubai Silicon Oasis', 'Dubai Investment Park'
  ],
  'Abu Dhabi': [
    'Abu Dhabi City', 'Al Ain', 'Ruwais', 'Madinat Zayed', 'Liwa',
    'Mirfa', 'Sila', 'Dalma Island'
  ]
};

// Google Places API configuration
export const GOOGLE_PLACES_CONFIG = {
  componentRestrictions: { country: [] }, // Will be set dynamically based on selected country
  fields: [
    'address_components',
    'formatted_address',
    'geometry',
    'name',
    'place_id',
    'types'
  ],
  types: ['address']
};

// Helper function to get states for a country
export const getStatesForCountry = (countryCode) => {
  return STATES_BY_COUNTRY[countryCode] || [];
};

// Helper function to get cities for a state
export const getCitiesForState = (stateName) => {
  return MAJOR_CITIES_BY_STATE[stateName] || [];
};

// Helper function to get country by code
export const getCountryByCode = (code) => {
  return COUNTRIES.find(country => country.code === code);
};

// Helper function to search countries
export const searchCountries = (searchTerm) => {
  if (!searchTerm) return COUNTRIES;

  const term = searchTerm.toLowerCase();
  return COUNTRIES.filter(country =>
    country.name.toLowerCase().includes(term) ||
    country.code.toLowerCase().includes(term)
  );
};

// Helper function to search states
export const searchStates = (countryCode, searchTerm) => {
  const states = getStatesForCountry(countryCode);
  if (!searchTerm) return states;

  const term = searchTerm.toLowerCase();
  return states.filter(state =>
    state.toLowerCase().includes(term)
  );
};

// Helper function to search cities
export const searchCities = (stateName, searchTerm) => {
  const cities = getCitiesForState(stateName);
  if (!searchTerm) return cities;

  const term = searchTerm.toLowerCase();
  return cities.filter(city =>
    city.toLowerCase().includes(term)
  );
};