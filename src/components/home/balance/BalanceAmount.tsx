import { Button } from "@heroui/react";
import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import { useState } from "react";

import BalanceFigure from "./BalanceFigure";

type BalanceAmountProps = {
  balance: bigint;
};

const BalanceAmount = ({ balance }: BalanceAmountProps) => {
  const [isHidden, setIsHidden] = useState(false);

  return (
    <div className="relative flex flex-col gap-1">
      <span className="text-bf-meta text-bf-on-brand-muted">Available balance</span>
      <div className="flex items-center gap-3">
        <BalanceFigure balance={balance} isHidden={isHidden} />
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label={isHidden ? "Show balance" : "Hide balance"}
          onPress={() => setIsHidden((hidden) => !hidden)}
          className="text-bf-on-brand-muted hover:bg-bf-on-brand/10 hover:text-bf-on-brand"
        >
          {isHidden ? <EyeSlashIcon size={20} aria-hidden /> : <EyeIcon size={20} aria-hidden />}
        </Button>
      </div>
    </div>
  );
};

export default BalanceAmount;
