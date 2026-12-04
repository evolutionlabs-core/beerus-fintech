import { Button } from "@heroui/react";
import { ArrowClockwiseIcon } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { refreshPendingTransfers } from "#/lib/transactions.functions";

const RefreshTransactionsButton = () => {
  const queryClient = useQueryClient();
  const refresh = useMutation({
    mutationFn: () => refreshPendingTransfers(),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["account"] }),
        queryClient.invalidateQueries({ queryKey: ["transfers"] }),
      ]),
  });

  return (
    <Button variant="outline" isPending={refresh.isPending} onPress={() => refresh.mutate()}>
      {!refresh.isPending && <ArrowClockwiseIcon size={16} aria-hidden />}
      {refresh.isPending ? "Refreshing…" : "Refresh"}
    </Button>
  );
};

export default RefreshTransactionsButton;
