import { useCallback, useEffect, useState } from "react";

const COPIED_RESET_MS = 2000;

type UseCopyToClipboardResult = {
  isCopied: boolean;
  copy: (text: string) => void;
};

const useCopyToClipboard = (): UseCopyToClipboardResult => {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timeout = window.setTimeout(() => setIsCopied(false), COPIED_RESET_MS);
    return () => window.clearTimeout(timeout);
  }, [isCopied]);

  const copy = useCallback((text: string): void => {
    navigator.clipboard.writeText(text).then(
      () => setIsCopied(true),
      () => setIsCopied(false),
    );
  }, []);

  return { isCopied, copy };
};

export { useCopyToClipboard };
