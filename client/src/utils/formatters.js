export const FOOD_CATEGORIES = [
  'Cooked Meals',
  'Packaged Food',
  'Bakery & Bread',
  'Fruits & Vegetables',
  'Dairy & Beverages',
  'Grains & Staples',
  'Other',
];

export const formatDateTime = (dateValue) => {
  if (!dateValue) return 'N/A';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDateOnly = (dateValue) => {
  if (!dateValue) return 'N/A';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const toDateTimeLocalValue = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
};

export const getTimeRemaining = (expiryDate) => {
  if (!expiryDate) return 'Unknown';
  const diff = new Date(expiryDate).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  if (days >= 1) return `${days}d ${hours % 24}h left`;
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours >= 1) return `${hours}h ${mins}m left`;
  return `${mins}m left`;
};

export const resolveImageUrl = (imagePath, fallbackImage) => {
  if (!imagePath) return fallbackImage;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  const base = import.meta.env.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, '')
    : '';
  return `${base}${imagePath.startsWith('/') ? imagePath : `/${imagePath}`}`;
};

export const getStatusBadgeClass = (status) => {
  const s = (status || '').toLowerCase();
  if (['available', 'accepted', 'completed'].includes(s)) return `badge badge-${s}`;
  if (['reserved', 'pending'].includes(s)) return `badge badge-${s}`;
  if (['expired', 'rejected', 'cancelled'].includes(s)) return `badge badge-${s}`;
  return 'badge badge-info';
};
