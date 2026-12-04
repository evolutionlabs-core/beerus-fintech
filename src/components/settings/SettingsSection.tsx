import type { ReactNode } from "react";

type SettingsSectionProps = {
  id: string;
  title: string;
  children: ReactNode;
};

const SettingsSection = ({ id, title, children }: SettingsSectionProps) => (
  <section aria-labelledby={id} className="flex flex-col gap-4">
    <h2 id={id} className="text-bf-section-title text-bf-ink">
      {title}
    </h2>
    {children}
  </section>
);

export default SettingsSection;
