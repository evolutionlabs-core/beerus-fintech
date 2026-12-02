import BeerusLogo from "#/components/brand/BeerusLogo";
import DetailRow from "#/components/DetailRow";
import TransferStatusChip from "#/components/transfers/TransferStatusChip";
import { formatDateTime, formatNaira } from "#/lib/format";
import type { AccountOverview, TransferDetail } from "#/lib/types";

type TransferReceiptProps = {
  transfer: TransferDetail;
  account: AccountOverview;
};

const TransferReceipt = ({ transfer, account }: TransferReceiptProps) => {
  const you = `${account.name} · ${account.bank_name}`;
  const counterparty = `${transfer.counterparty_name} · ${transfer.counterparty_bank_name}`;
  const isIncoming = transfer.direction === "in";

  return (
    <article
      aria-label="Receipt"
      className="overflow-hidden rounded-bf-lg border border-bf-line bg-bf-surface"
    >
      <div className="flex flex-col gap-4 bg-bf-brand p-6 text-bf-on-brand">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2.5 text-xl font-semibold tracking-[-0.02em]">
            <BeerusLogo className="size-6" />
            Beerus
          </span>
          <span className="text-bf-meta text-bf-on-brand-muted">Transfer receipt</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-[44px] leading-[52px] font-medium tracking-[-0.02em] tabular-nums">
            {formatNaira(transfer.amount_minor)}
          </span>
          <span className="flex items-center gap-2 text-bf-label font-normal text-bf-on-brand-muted">
            <TransferStatusChip status={transfer.status} showSuccess />
            {formatDateTime(transfer.created_at)}
          </span>
        </div>
      </div>
      <dl className="flex flex-col px-6 py-1 text-bf-body">
        <DetailRow label="From">{isIncoming ? counterparty : you}</DetailRow>
        <DetailRow label="To">{isIncoming ? you : counterparty}</DetailRow>
        <DetailRow label="Account number">{transfer.counterparty_account_number}</DetailRow>
        <DetailRow label="Narration">{transfer.narration}</DetailRow>
        <DetailRow label="Session ID">
          <span className="text-bf-label font-normal [overflow-wrap:anywhere]">
            {transfer.session_id}
          </span>
        </DetailRow>
      </dl>
    </article>
  );
};

export default TransferReceipt;
