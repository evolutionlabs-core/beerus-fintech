import { defineTask } from "nitro/task";

import { checkStuckTransfers } from "#/lib/stuck-transfers.server";

export default defineTask({
  meta: {
    name: "transfers:check",
    description: "Check sends still pending after 2 minutes and settle or refund them",
  },
  async run() {
    return { result: { checked: await checkStuckTransfers() } };
  },
});
