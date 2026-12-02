import DetailList from "#/components/DetailList";
import DetailRow from "#/components/DetailRow";
import SectionHeader from "#/components/SectionHeader";
import { formatNaira } from "#/lib/format";
import { getTotalDebited } from "#/lib/transfers";
import type { TransferDetail } from "#/lib/types";

const formatCharge = (amount: bigint, emptyLabel: string): string =>
  amount === 0n ? emptyLabel : formatNaira(amount);

type TransferBreakdownProps = {
  transfer: TransferDetail;
};

const TransferBreakdown = ({ transfer }: TransferBreakdownProps) => (
  <section aria-labelledby="breakdown-heading" className="flex flex-col gap-3">
    <SectionHeader headingId="breakdown-heading" title="Breakdown" />
    <DetailList>
      <DetailRow label="Amount sent">{formatNaira(transfer.amount_minor)}</DetailRow>
      <DetailRow label="Transfer fee">{formatCharge(transfer.fee_minor, "Free")}</DetailRow>
      <DetailRow label="Stamp duty">{formatCharge(transfer.stamp_duty_minor, "None")}</DetailRow>
      <DetailRow label="Total debited" isTotal>
        {formatNaira(getTotalDebited(transfer))}
      </DetailRow>
    </DetailList>
  </section>
);

export default TransferBreakdown;
