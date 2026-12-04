import { Button } from "@heroui/react";
import { DownloadSimpleIcon } from "@phosphor-icons/react";
import { useEffect } from "react";

const PRINT_DELAY_MS = 300;

const PrintActions = () => {
  useEffect(() => {
    const timeout = window.setTimeout(() => window.print(), PRINT_DELAY_MS);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <div className="flex justify-end print:hidden">
      <Button onPress={() => window.print()}>
        <DownloadSimpleIcon size={16} aria-hidden />
        Save as PDF
      </Button>
    </div>
  );
};

export default PrintActions;
