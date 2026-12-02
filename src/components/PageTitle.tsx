import type { ReactNode } from "react";

type PageTitleProps = {
  children: ReactNode;
};

const PageTitle = ({ children }: PageTitleProps) => (
  <h1 className="text-bf-page-title text-bf-ink">{children}</h1>
);

export default PageTitle;
