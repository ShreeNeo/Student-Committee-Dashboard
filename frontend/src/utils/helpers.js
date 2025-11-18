import { format, parseISO } from 'date-fns';

// Format date for display
export const formatDate = (date, formatStr = 'MMM dd, yyyy') => {
  if (!date) return '';
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, formatStr);
  } catch (error) {
    return date;
  }
};

// Format date for input fields
export const formatDateForInput = (date) => {
  if (!date) return '';
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'yyyy-MM-dd');
  } catch (error) {
    return '';
  }
};

// Get priority color
export const getPriorityColor = (priority, colors = {}) => {
  if (colors[priority]) return colors[priority];

  const defaultColors = {
    Critical: '#dc2626',
    High: '#ef4444',
    Medium: '#f59e0b',
    Low: '#eab308',
    None: '#22c55e',
    Hot: '#ef4444',
    Warm: '#f59e0b',
    Cold: '#3b82f6',
  };

  return defaultColors[priority] || '#6b7280';
};

// Get status badge class
export const getStatusBadgeClass = (status) => {
  const statusMap = {
    Open: 'badge-warning',
    Done: 'badge-success',
    'In Progress': 'badge-primary',
    Completed: 'badge-success',
    Cancelled: 'badge-gray',
    Failed: 'badge-danger',
    New: 'badge-primary',
    Testing: 'badge-warning',
    Closed: 'badge-gray',
    Planning: 'badge-gray',
    Confirmed: 'badge-success',
    Ongoing: 'badge-primary',
    Lead: 'badge-gray',
    Contacted: 'badge-primary',
    Qualified: 'badge-warning',
    Customer: 'badge-success',
    Lost: 'badge-danger',
  };

  return statusMap[status] || 'badge-gray';
};

// Validate field based on type
export const validateField = (value, column) => {
  if (column.required && (value === null || value === undefined || value === '')) {
    return `${column.name} is required`;
  }

  if (column.type === 'number' && value && isNaN(value)) {
    return `${column.name} must be a number`;
  }

  if (column.type === 'email' && value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return `${column.name} must be a valid email`;
    }
  }

  if (column.validationRules) {
    // Custom validation rules
    const { min, max, pattern } = column.validationRules;

    if (min !== undefined && value < min) {
      return `${column.name} must be at least ${min}`;
    }

    if (max !== undefined && value > max) {
      return `${column.name} must be at most ${max}`;
    }

    if (pattern && !new RegExp(pattern).test(value)) {
      return `${column.name} format is invalid`;
    }
  }

  return null;
};

// Validate entire entry
export const validateEntry = (data, columns) => {
  const errors = {};

  for (const column of columns) {
    const error = validateField(data[column.column_id], column);
    if (error) {
      errors[column.column_id] = error;
    }
  }

  return Object.keys(errors).length > 0 ? errors : null;
};

// Download file
export const downloadFile = (content, filename, type = 'text/csv') => {
  const blob = new Blob([content], { type });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// Debounce function
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Deep clone object
export const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

// Generate unique ID
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Filter array by search term
export const filterBySearch = (items, searchTerm, searchFields) => {
  if (!searchTerm) return items;

  const lowerSearch = searchTerm.toLowerCase();

  return items.filter(item => {
    return searchFields.some(field => {
      const value = item[field];
      if (!value) return false;

      if (Array.isArray(value)) {
        return value.some(v => String(v).toLowerCase().includes(lowerSearch));
      }

      return String(value).toLowerCase().includes(lowerSearch);
    });
  });
};

// Sort array by field
export const sortByField = (items, field, order = 'asc') => {
  return [...items].sort((a, b) => {
    const aVal = a[field];
    const bVal = b[field];

    if (aVal === bVal) return 0;
    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;

    const comparison = aVal > bVal ? 1 : -1;
    return order === 'asc' ? comparison : -comparison;
  });
};

// Parse CSV
export const parseCSV = (text) => {
  const lines = text.split('\n').filter(line => line.trim());
  if (lines.length === 0) return { headers: [], data: [] };

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    data.push(row);
  }

  return { headers, data };
};

// Convert to CSV
export const convertToCSV = (data, headers) => {
  const csvHeaders = headers.join(',');
  const csvRows = data.map(row => {
    return headers.map(header => {
      const value = row[header];
      if (value === null || value === undefined) return '';

      const stringValue = String(value);
      if (stringValue.includes(',') || stringValue.includes('"')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    }).join(',');
  });

  return [csvHeaders, ...csvRows].join('\n');
};

// Fuzzy match for column mapping
export const fuzzyMatch = (str1, str2) => {
  const s1 = str1.toLowerCase().replace(/[^a-z0-9]/g, '');
  const s2 = str2.toLowerCase().replace(/[^a-z0-9]/g, '');

  if (s1 === s2) return 100;

  const longer = s1.length > s2.length ? s1 : s2;
  const shorter = s1.length > s2.length ? s2 : s1;

  if (longer.includes(shorter)) {
    return 80;
  }

  // Calculate Levenshtein distance
  const distance = levenshteinDistance(s1, s2);
  const maxLength = Math.max(s1.length, s2.length);
  const similarity = ((maxLength - distance) / maxLength) * 100;

  return Math.round(similarity);
};

// Levenshtein distance
const levenshteinDistance = (str1, str2) => {
  const matrix = [];

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[str2.length][str1.length];
};

// Suggest column mapping
export const suggestColumnMapping = (sourceHeaders, targetColumns) => {
  const mapping = {};

  for (const sourceHeader of sourceHeaders) {
    let bestMatch = null;
    let bestScore = 0;

    for (const targetColumn of targetColumns) {
      const score = fuzzyMatch(sourceHeader, targetColumn.name);
      if (score > bestScore && score > 60) {
        bestScore = score;
        bestMatch = targetColumn.column_id;
      }
    }

    if (bestMatch) {
      mapping[bestMatch] = sourceHeader;
    }
  }

  return mapping;
};
