import { Modal, Spinner } from "@heroui/react";
import { useEffect, useState } from "react";

import { MAX_PIN_FAILURES, PIN_LENGTH } from "#/lib/pin";
import { verifyPin } from "#/lib/pin.functions";

import PinDots from "./PinDots";
import PinKeypad from "./PinKeypad";
import PinLocked from "./PinLocked";

type PinDialogProps = {
  onClose: () => void;
  onVerified: (pin: string) => void;
};

const formatTriesLeft = (tries: number): string =>
  `Wrong PIN. ${tries} ${tries === 1 ? "try" : "tries"} left.`;

const PinDialog = ({ onClose, onVerified }: PinDialogProps) => {
  const [pin, setPin] = useState("");
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_PIN_FAILURES);
  const [hasError, setHasError] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const isLocked = attemptsLeft === 0;

  const submit = (fullPin: string): void => {
    setIsChecking(true);
    verifyPin({ data: { pin: fullPin } })
      .then((check) => {
        if (check.ok) {
          onVerified(fullPin);
          return;
        }
        setAttemptsLeft(check.attemptsLeft);
        setHasError(true);
      })
      .catch(() => setHasError(true))
      .finally(() => {
        setIsChecking(false);
        setPin("");
      });
  };

  const addDigit = (digit: string): void => {
    if (isChecking || isLocked || pin.length >= PIN_LENGTH) return;
    const next = pin + digit;
    setPin(next);
    setHasError(false);
    if (next.length === PIN_LENGTH) submit(next);
  };

  const removeDigit = (): void => {
    if (isChecking) return;
    setPin((current) => current.slice(0, -1));
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (/^\d$/.test(event.key)) addDigit(event.key);
      if (event.key === "Backspace") removeDigit();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <Modal.Backdrop isOpen onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Modal.Container>
        <Modal.Dialog className="gap-6 p-6 sm:max-w-100">
          <Modal.CloseTrigger />
          <Modal.Header className="flex flex-col items-center gap-1 text-center">
            <Modal.Heading className="text-xl font-medium text-bf-ink">
              Enter your PIN
            </Modal.Heading>
            {!isLocked && (
              <p className="text-bf-label font-normal text-bf-ink-muted">
                Confirm this transfer with your 4-digit PIN.
              </p>
            )}
          </Modal.Header>
          <Modal.Body className="flex flex-col gap-5">
            {isLocked ? (
              <PinLocked />
            ) : (
              <>
                <div className="flex flex-col items-center gap-3">
                  <PinDots filled={pin.length} length={PIN_LENGTH} hasError={hasError} />
                  <p
                    role={hasError ? "alert" : undefined}
                    className={`flex h-5 items-center gap-2 text-bf-meta ${hasError ? "text-bf-danger" : "text-bf-ink-muted"}`}
                  >
                    {isChecking && (
                      <>
                        <Spinner size="sm" />
                        Checking…
                      </>
                    )}
                    {!isChecking && hasError && formatTriesLeft(attemptsLeft)}
                  </p>
                </div>
                <PinKeypad onDigit={addDigit} onDelete={removeDigit} isDisabled={isChecking} />
              </>
            )}
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
};

export default PinDialog;
