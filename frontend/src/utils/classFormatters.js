export const toCompactCode = (name = '') =>
  String(name)
    .trim()
    .replace(/^(class|grade)\s+/i, '')
    .replace(/\s+/g, '')
    .toUpperCase();

export const parseGradeSection = (name = '') => {
  const compact = toCompactCode(name);
  const match = compact.match(/^(.*\d)[-\s]*([A-H])$/i);
  if (match) {
    return { grade: match[1].toUpperCase(), section: match[2].toUpperCase() };
  }
  return { grade: compact, section: '' };
};

export const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

export const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`;
