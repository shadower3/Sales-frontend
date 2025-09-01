/**
 * Format a date to a localized string
 * @param {string | Date} date - The date to format
 * @returns {string} The formatted date string
 */
export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-GH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

/**
 * Format a number as currency
 * @param {number} amount - The amount to format
 * @param {string} currency - The currency code (default: GHS)
 * @returns {string} The formatted currency string
 */
export const formatCurrency = (amount, currency = 'GHS') => {
  if (typeof amount !== 'number') return '₵0.00';
  
  const currencySymbols = {
    'USD': '$',
    'EUR': '€',
    'GBP': '£',
    'JPY': '¥',
    'GHS': '₵'
  };
  
  const symbol = currencySymbols[currency] || '₵';
  
  return `${symbol}${new Intl.NumberFormat('en-GH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)}`;
};

/**
 * Format a number with thousand separators
 * @param {number} num - The number to format
 * @returns {string} The formatted number string
 */
export const formatNumber = (num) => {
  if (typeof num !== 'number') return '0';
  return new Intl.NumberFormat('en-GH').format(num);
};


