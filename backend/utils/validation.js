function isValidExperience(value) {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) return false;
  const years = Number(value);
  return Number.isFinite(years) && years >= 0;
}

module.exports = { isValidExperience };
