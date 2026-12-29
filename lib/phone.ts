/**
 * Turns whatever the customer typed into the 11-digit form (01xxxxxxxxx), or null when it is not
 * an Egyptian mobile number. Accepts spaces, dashes, Arabic digits and a +20 / 0020 prefix.
 * Used both when saving a lead and when marking it converted, so the two always match.
 */
export function normalizeEgyptianMobile(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const phone = input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[^\d+]/g, "")
    .replace(/^(?:\+|00)?20(?=0?1\d{9}$)0?/, "0");
  return /^01\d{9}$/.test(phone) ? phone : null;
}

/** 01012345678 -> 201012345678 */
export const toInternational = (phone: string) => `20${phone.slice(1)}`;
