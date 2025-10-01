/**
 * INTELLIGENT SEARCH COMPONENT
 * Universal search component with fuzzy matching, filtering, and real-time suggestions
 * Used across Patient Search, Doctor Search, Medicine Search, etc.
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Avatar,
  Chip,
  Box,
  Typography,
  Paper,
  InputAdornment,
  Divider,
  Alert
} from '@mui/material';
import {
  Search as SearchIcon,
  Person as PersonIcon,
  LocalHospital as DoctorIcon,
  Medication as MedicineIcon,
  Business as OrganizationIcon,
  Clear as ClearIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const IntelligentSearch = ({
  data = [],
  searchFields = ['name'],
  displayFields = [],
  onSelect = () => {},
  placeholder = "Search...",
  searchType = "general", // patient, doctor, medicine, organization
  maxResults = 5,
  enableFuzzySearch = true,
  showClearButton = true,
  autoFocus = false,
  size = "medium",
  sx = {}
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredData, setFilteredData] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Icon mapping for different search types
  const getIcon = (type, item) => {
    const iconMap = {
      patient: <PersonIcon />,
      doctor: <DoctorIcon />,
      medicine: <MedicineIcon />,
      organization: <OrganizationIcon />,
      general: <SearchIcon />
    };
    return iconMap[type] || iconMap.general;
  };

  // Color mapping for different types
  const getAvatarColor = (type) => {
    const colorMap = {
      patient: 'primary',
      doctor: 'secondary',
      medicine: 'success',
      organization: 'warning',
      general: 'info'
    };
    return colorMap[type] || colorMap.general;
  };

  // Simple fuzzy search implementation
  const fuzzyMatch = (text, searchTerm) => {
    if (!enableFuzzySearch) {
      return text.toLowerCase().includes(searchTerm.toLowerCase());
    }

    const searchChars = searchTerm.toLowerCase().split('');
    const textChars = text.toLowerCase().split('');
    let searchIndex = 0;

    for (let i = 0; i < textChars.length && searchIndex < searchChars.length; i++) {
      if (textChars[i] === searchChars[searchIndex]) {
        searchIndex++;
      }
    }

    return searchIndex === searchChars.length;
  };

  // Advanced search with scoring
  const performSearch = useMemo(() => {
    if (!searchTerm.trim()) {
      return [];
    }

    const results = data.map(item => {
      let score = 0;
      let matchedFields = [];

      // Search across all specified fields
      searchFields.forEach(field => {
        const fieldValue = String(item[field] || '');
        const lowerFieldValue = fieldValue.toLowerCase();
        const lowerSearchTerm = searchTerm.toLowerCase();

        // Exact match (highest score)
        if (lowerFieldValue === lowerSearchTerm) {
          score += 100;
          matchedFields.push({ field, type: 'exact', value: fieldValue });
        }
        // Starts with (high score)
        else if (lowerFieldValue.startsWith(lowerSearchTerm)) {
          score += 50;
          matchedFields.push({ field, type: 'prefix', value: fieldValue });
        }
        // Contains (medium score)
        else if (lowerFieldValue.includes(lowerSearchTerm)) {
          score += 25;
          matchedFields.push({ field, type: 'contains', value: fieldValue });
        }
        // Fuzzy match (low score)
        else if (fuzzyMatch(fieldValue, searchTerm)) {
          score += 10;
          matchedFields.push({ field, type: 'fuzzy', value: fieldValue });
        }
      });

      return {
        ...item,
        _searchScore: score,
        _matchedFields: matchedFields
      };
    })
    .filter(item => item._searchScore > 0)
    .sort((a, b) => b._searchScore - a._searchScore)
    .slice(0, maxResults);

    return results;
  }, [data, searchTerm, searchFields, maxResults, enableFuzzySearch]);

  useEffect(() => {
    setIsSearching(true);
    const timer = setTimeout(() => {
      setFilteredData(performSearch);
      setIsSearching(false);
    }, 200); // Debounce search

    return () => clearTimeout(timer);
  }, [performSearch]);

  const handleSelect = (item) => {
    onSelect(item);
    setSearchTerm('');
    setFilteredData([]);
  };

  const handleClear = () => {
    setSearchTerm('');
    setFilteredData([]);
  };

  const renderListItem = (item, index) => {
    const primary = item[displayFields[0] || 'name'] || 'Unknown';
    const secondary = displayFields.slice(1).map(field =>
      `${field}: ${item[field] || 'N/A'}`
    ).join(' | ');

    const getMatchBadge = () => {
      const bestMatch = item._matchedFields?.reduce((best, current) => {
        const scoreMap = { exact: 4, prefix: 3, contains: 2, fuzzy: 1 };
        return scoreMap[current.type] > scoreMap[best?.type || 'fuzzy'] ? current : best;
      }, null);

      if (!bestMatch) return null;

      const badgeColors = {
        exact: 'success',
        prefix: 'info',
        contains: 'warning',
        fuzzy: 'default'
      };

      return (
        <Chip
          size="small"
          label={bestMatch.type.toUpperCase()}
          color={badgeColors[bestMatch.type]}
          variant="outlined"
          sx={{ fontSize: '0.7rem', height: 20 }}
        />
      );
    };

    return (
      <motion.div
        key={item.id || index}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.2, delay: index * 0.05 }}
      >
        <ListItem
          button
          onClick={() => handleSelect(item)}
          sx={{
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            mb: 0.5,
            transition: 'all 0.2s',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: 'primary.50',
              transform: 'translateX(4px)',
              boxShadow: 2
            }
          }}
        >
          <ListItemIcon>
            <Avatar
              sx={{
                bgcolor: `${getAvatarColor(searchType)}.main`,
                width: size === 'small' ? 32 : 40,
                height: size === 'small' ? 32 : 40
              }}
            >
              {getIcon(searchType, item)}
            </Avatar>
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography
                variant={size === 'small' ? 'body2' : 'subtitle1'}
                fontWeight="bold"
              >
                {primary}
              </Typography>
            }
            secondary={
              secondary && (
                <Typography
                  variant={size === 'small' ? 'caption' : 'body2'}
                  color="text.secondary"
                >
                  {secondary}
                </Typography>
              )
            }
          />
          <ListItemSecondaryAction>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
              {getMatchBadge()}
              <Typography variant="caption" color="text.secondary">
                Score: {item._searchScore}
              </Typography>
            </Box>
          </ListItemSecondaryAction>
        </ListItem>
      </motion.div>
    );
  };

  return (
    <Box sx={{ position: 'relative', ...sx }}>
      <TextField
        fullWidth
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder={placeholder}
        variant="outlined"
        autoFocus={autoFocus}
        size={size}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color={isSearching ? "primary" : "action"} />
            </InputAdornment>
          ),
          endAdornment: showClearButton && searchTerm && (
            <InputAdornment position="end">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ClearIcon
                  sx={{ cursor: 'pointer', color: 'text.secondary' }}
                  onClick={handleClear}
                />
              </motion.div>
            </InputAdornment>
          )
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': { borderColor: 'primary.main' },
            '&.Mui-focused fieldset': { borderWidth: 2 }
          }
        }}
      />

      <AnimatePresence>
        {searchTerm && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Paper
              elevation={8}
              sx={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                zIndex: 1000,
                mt: 1,
                maxHeight: 400,
                overflow: 'auto',
                borderRadius: 2
              }}
            >
              {isSearching ? (
                <Box sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    🔍 Searching...
                  </Typography>
                </Box>
              ) : filteredData.length > 0 ? (
                <>
                  <Box sx={{ p: 1, bgcolor: 'grey.50' }}>
                    <Typography variant="caption" color="text.secondary">
                      {filteredData.length} result{filteredData.length !== 1 ? 's' : ''} found
                      {filteredData.length === maxResults && ` (showing top ${maxResults})`}
                    </Typography>
                  </Box>
                  <Divider />
                  <List sx={{ py: 1 }}>
                    <AnimatePresence>
                      {filteredData.map(renderListItem)}
                    </AnimatePresence>
                  </List>
                </>
              ) : (
                <Alert severity="info" sx={{ m: 1 }}>
                  No results found for "{searchTerm}"
                  {enableFuzzySearch && (
                    <Typography variant="caption" display="block">
                      Try partial matches or check spelling
                    </Typography>
                  )}
                </Alert>
              )}
            </Paper>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
};

export default IntelligentSearch;