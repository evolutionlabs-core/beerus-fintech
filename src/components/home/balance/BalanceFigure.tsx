import { splitNaira } from "#/lib/format";

type BalanceFigureProps = {
  balance: bigint;
  isHidden: boolean;
};

const BalanceFigure = ({ balance, isHidden }: BalanceFigureProps) => {
  if (isHidden) {
    return (
      <span className="text-bf-balance tracking-[0.04em]">
        <span aria-hidden>₦ ••••••</span>
        <span className="sr-only">Balance hidden</span>
      </span>
    );
  }

  const { whole, fraction } = splitNaira(balance);

  return (
    <span className="text-bf-balance tabular-nums">
      {whole}
      <span className="text-[0.6em] text-bf-on-brand-muted">.{fraction}</span>
    </span>
  );
};

export default BalanceFigure;
