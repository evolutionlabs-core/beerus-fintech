import type { Icon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

const TONES = {
  pending: "bg-bf-pending-tint text-bf-pending",
  credit: "bg-bf-credit-soft text-bf-credit",
} as const;

type StatusNoticeProps = {
  tone: keyof typeof TONES;
  icon: Icon;
  children: ReactNode;
};

const StatusNotice = ({ tone, icon: NoticeIcon, children }: StatusNoticeProps) => (
  <div
    role="status"
    className={`flex items-center gap-3 rounded-bf-md px-5 py-4 text-bf-label font-normal ${TONES[tone]}`}
  >
    <NoticeIcon size={20} aria-hidden className="shrink-0" />
    <span>{children}</span>
  </div>
);

export default StatusNotice;
