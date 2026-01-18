// Simple allowlist of common US cities for lightweight validation without external APIs.
// Format: "City, ST" with state postal codes.

const STATE_CODES = new Set([
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC"
]);

const CITY_STATE_ALLOWLIST: Array<{ city: string; state: string }> = [
  { city: "New York", state: "NY" },
  { city: "Los Angeles", state: "CA" },
  { city: "Chicago", state: "IL" },
  { city: "Houston", state: "TX" },
  { city: "Phoenix", state: "AZ" },
  { city: "Philadelphia", state: "PA" },
  { city: "San Antonio", state: "TX" },
  { city: "San Diego", state: "CA" },
  { city: "Dallas", state: "TX" },
  { city: "San Jose", state: "CA" },
  { city: "Austin", state: "TX" },
  { city: "Jacksonville", state: "FL" },
  { city: "Fort Worth", state: "TX" },
  { city: "Columbus", state: "OH" },
  { city: "Charlotte", state: "NC" },
  { city: "San Francisco", state: "CA" },
  { city: "Indianapolis", state: "IN" },
  { city: "Seattle", state: "WA" },
  { city: "Denver", state: "CO" },
  { city: "Washington", state: "DC" },
  { city: "Boston", state: "MA" },
  { city: "El Paso", state: "TX" },
  { city: "Nashville", state: "TN" },
  { city: "Detroit", state: "MI" },
  { city: "Oklahoma City", state: "OK" },
  { city: "Portland", state: "OR" },
  { city: "Las Vegas", state: "NV" },
  { city: "Memphis", state: "TN" },
  { city: "Louisville", state: "KY" },
  { city: "Baltimore", state: "MD" },
  { city: "Milwaukee", state: "WI" },
  { city: "Albuquerque", state: "NM" },
  { city: "Tucson", state: "AZ" },
  { city: "Fresno", state: "CA" },
  { city: "Mesa", state: "AZ" },
  { city: "Sacramento", state: "CA" },
  { city: "Atlanta", state: "GA" },
  { city: "Kansas City", state: "MO" },
  { city: "Colorado Springs", state: "CO" },
  { city: "Miami", state: "FL" },
  { city: "Raleigh", state: "NC" },
  { city: "Omaha", state: "NE" },
  { city: "Long Beach", state: "CA" },
  { city: "Virginia Beach", state: "VA" },
  { city: "Oakland", state: "CA" },
  { city: "Minneapolis", state: "MN" },
  { city: "Tulsa", state: "OK" },
  { city: "Arlington", state: "TX" },
  { city: "Tampa", state: "FL" },
  { city: "New Orleans", state: "LA" },
  { city: "Wichita", state: "KS" },
  { city: "Cleveland", state: "OH" },
  { city: "Bakersfield", state: "CA" },
  { city: "Aurora", state: "CO" },
  { city: "Anaheim", state: "CA" },
  { city: "Honolulu", state: "HI" },
  { city: "Santa Ana", state: "CA" },
  { city: "Riverside", state: "CA" },
  { city: "Corpus Christi", state: "TX" },
  { city: "Lexington", state: "KY" },
  { city: "Henderson", state: "NV" },
  { city: "Stockton", state: "CA" },
  { city: "Saint Paul", state: "MN" },
  { city: "Cincinnati", state: "OH" },
  { city: "St. Louis", state: "MO" },
  { city: "Pittsburgh", state: "PA" },
  { city: "Greensboro", state: "NC" },
  { city: "Lincoln", state: "NE" },
  { city: "Anchorage", state: "AK" },
  { city: "Plano", state: "TX" },
  { city: "Orlando", state: "FL" },
  { city: "Irvine", state: "CA" },
  { city: "Newark", state: "NJ" },
  { city: "Durham", state: "NC" },
  { city: "Chula Vista", state: "CA" },
  { city: "Toledo", state: "OH" },
  { city: "Jersey City", state: "NJ" },
  { city: "Chandler", state: "AZ" },
  { city: "Fort Wayne", state: "IN" },
  { city: "Buffalo", state: "NY" },
  { city: "Madison", state: "WI" },
  { city: "Lubbock", state: "TX" },
  { city: "Laredo", state: "TX" },
  { city: "Glendale", state: "AZ" },
  { city: "Reno", state: "NV" },
  { city: "Hialeah", state: "FL" },
  { city: "Garland", state: "TX" },
  { city: "Scottsdale", state: "AZ" },
  { city: "Chesapeake", state: "VA" },
  { city: "Irving", state: "TX" },
  { city: "Fremont", state: "CA" },
  { city: "Boise", state: "ID" },
  { city: "Richmond", state: "VA" },
  { city: "Baton Rouge", state: "LA" },
  { city: "San Bernardino", state: "CA" },
  { city: "Spokane", state: "WA" },
  { city: "Des Moines", state: "IA" },
  { city: "Modesto", state: "CA" },
  { city: "Birmingham", state: "AL" },
  { city: "Tacoma", state: "WA" },
  { city: "Fontana", state: "CA" },
  { city: "Oxnard", state: "CA" },
  { city: "Fayetteville", state: "NC" },
  { city: "Moreno Valley", state: "CA" },
  { city: "Rochester", state: "NY" },
  { city: "Huntington Beach", state: "CA" },
  { city: "Yonkers", state: "NY" },
  { city: "Glendale", state: "CA" },
  { city: "Aurora", state: "IL" },
  { city: "Salt Lake City", state: "UT" },
  { city: "Amarillo", state: "TX" },
  { city: "Little Rock", state: "AR" },
  { city: "Akron", state: "OH" },
  { city: "Augusta", state: "GA" },
  { city: "Grand Rapids", state: "MI" },
  { city: "Huntsville", state: "AL" },
  { city: "Mobile", state: "AL" },
  { city: "Tallahassee", state: "FL" },
  { city: "Knoxville", state: "TN" },
  { city: "Worcester", state: "MA" },
  { city: "Shreveport", state: "LA" },
  { city: "Overland Park", state: "KS" },
  { city: "Brownsville", state: "TX" },
  { city: "Tempe", state: "AZ" },
  { city: "McKinney", state: "TX" },
  { city: "Cape Coral", state: "FL" },
  { city: "Sioux Falls", state: "SD" },
  { city: "Providence", state: "RI" },
  { city: "Chattanooga", state: "TN" },
  { city: "Fort Lauderdale", state: "FL" },
  { city: "Newport News", state: "VA" },
  { city: "Rancho Cucamonga", state: "CA" },
  { city: "Santa Rosa", state: "CA" },
  { city: "Oceanside", state: "CA" },
  { city: "Garden Grove", state: "CA" },
  { city: "Vancouver", state: "WA" },
  { city: "Ontario", state: "CA" },
  { city: "Sioux City", state: "IA" },
  { city: "Jackson", state: "MS" },
  { city: "Springfield", state: "MO" },
  { city: "Fort Collins", state: "CO" },
  { city: "Eugene", state: "OR" },
  { city: "Salem", state: "OR" },
  { city: "Lancaster", state: "CA" },
  { city: "Pembroke Pines", state: "FL" },
  { city: "Corona", state: "CA" },
  { city: "Elk Grove", state: "CA" },
  { city: "Savannah", state: "GA" },
  { city: "Cary", state: "NC" },
  { city: "Peoria", state: "AZ" },
  { city: "Paterson", state: "NJ" },
  { city: "Alexandria", state: "VA" },
  { city: "Hayward", state: "CA" },
  { city: "Bonita Springs", state: "FL" },
  { city: "Columbia", state: "SC" }
];

const cityKey = (city: string, state: string) => `${city.toLowerCase()}|${state.toUpperCase()}`;
const CITY_SET = new Set(CITY_STATE_ALLOWLIST.map((c) => cityKey(c.city, c.state)));

export function normalizeUSCity(input: string | null | undefined): { ok: boolean; canonical?: string; error?: string } {
  const raw = typeof input === "string" ? input.trim() : "";
  if (!raw) return { ok: true, canonical: "" }; // allow empty

  // Require "City, ST" format.
  const match = raw.match(/^([A-Za-z0-9 .,'-]+),\s*([A-Za-z]{2})$/);
  if (!match) {
    return {
      ok: false,
      error: "Use the format 'City, ST' (e.g., Seattle, WA)",
    };
  }

  const city = match[1].replace(/\s+/g, " ").trim();
  const state = match[2].toUpperCase();

  if (!STATE_CODES.has(state)) {
    return { ok: false, error: "Use a valid US state code" };
  }

  const key = cityKey(city, state);
  if (!CITY_SET.has(key)) {
    return { ok: false, error: "City not found in US allowlist" };
  }

  const canonical = `${city}, ${state}`;
  return { ok: true, canonical };
}
