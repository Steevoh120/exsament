export const PHONE_PATTERN = "0[17][0-9]{8}";
export const PHONE_PLACEHOLDER = "07XXXXXXXX or 01XXXXXXXX";
export const PHONE_HINT = "Starts with 07 or 01, followed by 8 digits";

export function sanitizePhoneInput(value: string) {
  const digits = value.replace(/\D/g, "");
  const validPrefix =
    digits === "" ||
    digits === "0" ||
    digits.startsWith("07") ||
    digits.startsWith("01");
  return validPrefix ? digits.slice(0, 10) : "";
}
