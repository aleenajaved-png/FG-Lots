/** Turns a Google geocoding result into the { abbr, name } parts the search uses. */
export function parseAddress(result) {
  const parts = {};
  for (const { types, shortName, longName } of result?.addressComponents || []) {
    parts[types[0]] = { abbr: shortName, name: longName };
  }
  return {
    zipCode: parts.postal_code || parts.postal_code_prefix,
    state: parts.administrative_area_level_1,
    country: parts.country,
  };
}
