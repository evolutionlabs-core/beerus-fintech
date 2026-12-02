import type { ReactNode } from "react";

type LoadingRegionProps = {
  label: string;
  className?: string;
  children: ReactNode;
};

const LoadingRegion = ({ label, className, children }: LoadingRegionProps) => (
  <div role="status" aria-busy="true" className={className}>
    {children}
    <span className="sr-only">{label}</span>
  </div>
);

export default LoadingRegion;
