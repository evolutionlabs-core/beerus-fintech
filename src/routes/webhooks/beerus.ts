import { createFileRoute } from "@tanstack/react-router";

import { WebhookError, handleWebhook, signedByBeerus } from "#/lib/webhooks.server";
import type { WebhookEvent } from "#/lib/webhooks.server";

export const Route = createFileRoute("/webhooks/beerus")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const id = request.headers.get("webhook-id");
        const timestamp = request.headers.get("webhook-timestamp");
        const signature = request.headers.get("webhook-signature");
        const body = Buffer.from(await request.arrayBuffer());

        if (!id || !timestamp || !signature || !signedByBeerus(id, timestamp, signature, body)) {
          return Response.json({ error: "Invalid signature" }, { status: 401 });
        }

        try {
          const event = JSON.parse(body.toString("utf8")) as WebhookEvent;
          await handleWebhook(id, event);
          return new Response(null, { status: 200 });
        } catch (error) {
          const status = error instanceof WebhookError ? error.status : 500;
          console.error(`Webhook ${id} failed`, error);
          return Response.json({ error: "Webhook not processed" }, { status });
        }
      },
    },
  },
});
