const SEND_NETWORKS = ["beerus", "bank"] as const;

type SendNetwork = (typeof SEND_NETWORKS)[number];

const ACCOUNT_NUMBER_LENGTH = 10;

const isSendNetwork = (value: unknown): value is SendNetwork =>
  SEND_NETWORKS.includes(value as SendNetwork);

const isAccountNumber = (value: unknown): value is string =>
  typeof value === "string" && new RegExp(`^\\d{${ACCOUNT_NUMBER_LENGTH}}$`).test(value);

const toAccountNumberInput = (value: string): string =>
  value.replace(/\D/g, "").slice(0, ACCOUNT_NUMBER_LENGTH);

export { ACCOUNT_NUMBER_LENGTH, isAccountNumber, isSendNetwork, toAccountNumberInput };
export type { SendNetwork };
