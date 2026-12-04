import { Button } from "@heroui/react";
import { ArrowClockwiseIcon } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { transferQueryOptions } from "#/lib/queries";
import { refreshTransfer } from "#/lib/transactions.functions";

type TransferStatusCheckProps = {
  transferId: string;
};

const TransferStatusCheck = ({ transferId }: TransferStatusCheckProps) => {
  const queryClient = useQueryClient();
  const check = useMutation({
    mutationFn: () => refreshTransfer({ data: transferId }),
    onSuccess: (transfer) => {
      queryClient.setQueryData(transferQueryOptions(transferId).queryKey, transfer);
      if (transfer?.status === "pending") return;
      void queryClient.invalidateQueries({ queryKey: ["account"] });
      void queryClient.invalidateQueries({ queryKey: ["transfers"] });
    },
  });

  const isStillPending = check.isSuccess && check.data?.status === "pending";

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="outline"
        size="lg"
        fullWidth
        isPending={check.isPending}
        onPress={() => check.mutate()}
        className="h-11"
      >
        <ArrowClockwiseIcon size={16} aria-hidden />
        {isStillPending ? "Still pending" : "Check status"}
      </Button>
      {check.isError && (
        <p role="alert" className="text-center text-bf-meta text-bf-danger">
          {check.error.message}
        </p>
      )}
    </div>
  );
};

export default TransferStatusCheck;
