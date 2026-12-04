type PinDotsProps = {
  filled: number;
  length: number;
  hasError: boolean;
};

const getDotClasses = (isFilled: boolean, hasError: boolean): string => {
  if (isFilled) return "border-bf-ink bg-bf-ink";
  return hasError ? "border-bf-danger" : "border-bf-line-strong";
};

const PinDots = ({ filled, length, hasError }: PinDotsProps) => (
  <div
    role="img"
    aria-label={`${filled} of ${length} digits entered`}
    className="flex justify-center gap-3"
  >
    {Array.from({ length }, (_, index) => (
      <span
        key={index}
        className={`size-4 rounded-bf-full border-2 ${getDotClasses(index < filled, hasError)}`}
      />
    ))}
  </div>
);

export default PinDots;
