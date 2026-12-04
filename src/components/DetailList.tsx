import type { ReactNode } from "react";

type DetailListProps = {
  children: ReactNode;
};

const DetailList = ({ children }: DetailListProps) => (
  <dl className="flex flex-col rounded-bf-lg bg-bf-surface-muted px-6 py-2 text-bf-label font-normal">
    {children}
  </dl>
);

export default DetailList;
