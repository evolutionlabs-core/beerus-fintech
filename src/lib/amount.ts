const AMOUNT_PATTERN = /^\d*(\.\d{0,2})?$/;

const sanitizeAmountInput = (value: string): string => {
  const cleaned = value.replace(/[^\d.]/g, "");
  const [whole = "", ...rest] = cleaned.split(".");
  const fraction = rest.join("").slice(0, 2);
  const trimmedWhole = whole.replace(/^0+(?=\d)/, "");
  return rest.length > 0 ? `${trimmedWhole}.${fraction}` : trimmedWhole;
};

const formatAmountInput = (value: string): string => {
  const [whole = "", fraction] = value.split(".");
  const grouped = whole ? Number(whole).toLocaleString("en-NG") : "";
  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
};

const parseAmountInput = (value: string): bigint | null => {
  if (!value || !AMOUNT_PATTERN.test(value)) return null;
  const [whole = "0", fraction = ""] = value.split(".");
  return BigInt(whole || "0") * 100n + BigInt(fraction.padEnd(2, "0") || "0");
};

export { formatAmountInput, parseAmountInput, sanitizeAmountInput };
