const PIN_LENGTH = 4;
const PIN_PATTERN = /^\d{4}$/;
const MAX_PIN_FAILURES = 3;
const PIN_LOCK_MINUTES = 15;

type PinCheck = { ok: true } | { ok: false; attemptsLeft: number };

export { MAX_PIN_FAILURES, PIN_LENGTH, PIN_LOCK_MINUTES, PIN_PATTERN };
export type { PinCheck };
