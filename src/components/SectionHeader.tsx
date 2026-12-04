import { Link } from "@tanstack/react-router";
import type { LinkProps } from "@tanstack/react-router";

type SectionHeaderProps = {
  headingId: string;
  title: string;
  link?: {
    to: NonNullable<LinkProps["to"]>;
    label: string;
  };
};

const SectionHeader = ({ headingId, title, link }: SectionHeaderProps) => (
  <div className="flex items-baseline justify-between gap-3">
    <h2 id={headingId} className="text-bf-section-title text-bf-ink">
      {title}
    </h2>
    {link && (
      <Link
        to={link.to}
        className="rounded-bf-sm text-bf-label text-bf-brand-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bf-brand-text"
      >
        {link.label}
      </Link>
    )}
  </div>
);

export default SectionHeader;
