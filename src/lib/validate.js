export const isValidEmail = (email) => {
  if (!email) return false;
  // Simple RFC 5322-inspired regex sufficient for UI validation
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
  return re.test(String(email).toLowerCase());
};
