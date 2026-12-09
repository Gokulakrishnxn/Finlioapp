/** Indian states / UTs with their GST state codes. */
export const STATES = [
  ["01", "Jammu and Kashmir"], ["02", "Himachal Pradesh"], ["03", "Punjab"], ["04", "Chandigarh"],
  ["05", "Uttarakhand"], ["06", "Haryana"], ["07", "Delhi"], ["08", "Rajasthan"], ["09", "Uttar Pradesh"],
  ["10", "Bihar"], ["11", "Sikkim"], ["12", "Arunachal Pradesh"], ["13", "Nagaland"], ["14", "Manipur"],
  ["15", "Mizoram"], ["16", "Tripura"], ["17", "Meghalaya"], ["18", "Assam"], ["19", "West Bengal"],
  ["20", "Jharkhand"], ["21", "Odisha"], ["22", "Chhattisgarh"], ["23", "Madhya Pradesh"], ["24", "Gujarat"],
  ["26", "Dadra and Nagar Haveli and Daman and Diu"], ["27", "Maharashtra"], ["29", "Karnataka"], ["30", "Goa"],
  ["31", "Lakshadweep"], ["32", "Kerala"], ["33", "Tamil Nadu"], ["34", "Puducherry"],
  ["35", "Andaman and Nicobar Islands"], ["36", "Telangana"], ["37", "Andhra Pradesh"], ["38", "Ladakh"],
  ["97", "Other territory"],
] as const;

export const STATE_NAME: Record<string, string> = Object.fromEntries(STATES);

export function stateName(code: string | null | undefined) {
  return code ? (STATE_NAME[code] ?? code) : "";
}

export const GST_RATES = [0, 5, 12, 18, 28] as const;

export const UNITS = ["nos", "hrs", "days", "months", "kg", "pcs", "box", "set", "licence"] as const;

/** Basic GSTIN shape check: 2-digit state, PAN, entity number, Z, checksum. */
export function isGstin(v: string) {
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v.trim().toUpperCase());
}

/** The state code embedded in a GSTIN. */
export function stateFromGstin(v: string | null | undefined) {
  const code = v?.trim().slice(0, 2);
  return code && STATE_NAME[code] ? code : null;
}
