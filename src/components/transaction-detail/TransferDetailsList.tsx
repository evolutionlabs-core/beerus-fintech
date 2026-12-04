import CopyValueButton from "#/components/CopyValueButton";
import DetailList from "#/components/DetailList";
import DetailRow from "#/components/DetailRow";
import SectionHeader from "#/components/SectionHeader";
import { formatDateTime } from "#/lib/format";
import { getFailureReason } from "#/lib/transfers";
import type { TransferDetail } from "#/lib/types";

type TransferDetailsListProps = {
  transfer: TransferDetail;
};

const TransferDetailsList = ({ transfer }: TransferDetailsListProps) => (
  <section aria-labelledby="details-heading" className="flex flex-col gap-3">
    <SectionHeader headingId="details-heading" title="Details" />
    <DetailList>
      <DetailRow label={transfer.direction === "in" ? "From" : "Recipient"}>
        {transfer.counterparty_name}
      </DetailRow>
      <DetailRow label="Account number">{transfer.counterparty_account_number}</DetailRow>
      <DetailRow label="Bank">{transfer.counterparty_bank_name}</DetailRow>
      <DetailRow label="Narration">{transfer.narration}</DetailRow>
      <DetailRow label="Date">{formatDateTime(transfer.created_at)}</DetailRow>
      {transfer.status === "failed" && (
        <DetailRow label="Reason">{getFailureReason(transfer)}</DetailRow>
      )}
      {transfer.session_id && (
        <DetailRow label="Session ID">
          <span className="flex items-center justify-end gap-1 text-bf-meta font-normal [overflow-wrap:anywhere]">
            {transfer.session_id}
            <CopyValueButton value={transfer.session_id} valueName="session ID" isIconOnly />
          </span>
        </DetailRow>
      )}
    </DetailList>
  </section>
);

export default TransferDetailsList;
