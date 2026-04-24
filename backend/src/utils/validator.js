const isValid = (str) => {
  const trimmed = str.trim();
  if (!/^[A-Z]->[A-Z]$/.test(trimmed)) return false;
  if (trimmed[0] === trimmed[3]) return false;
  return true;
};

module.exports = { isValid };