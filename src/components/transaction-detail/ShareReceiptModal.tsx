import { Button, Modal } from "@heroui/react";
import { ShareNetworkIcon } from "@phosphor-icons/react";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { useCopyToClipboard } from "#/hooks/useCopyToClipboard";
import type { AccountOverview, TransferDetail } from "#/lib/types";

import ReceiptFormatPicker from "./ReceiptFormatPicker";
import type { ReceiptFormat } from "./ReceiptFormatPicker";
import TransferReceipt from "./TransferReceipt";

const ACTION_LABELS = {
  pdf: "Download PDF",
  link: "Copy link",
} as const satisfies Record<ReceiptFormat, string>;

type ShareReceiptModalProps = {
  transfer: TransferDetail;
  account: AccountOverview;
};

const ShareReceiptModal = ({ transfer, account }: ShareReceiptModalProps) => {
  const [format, setFormat] = useState<ReceiptFormat>("pdf");
  const { isCopied, copy } = useCopyToClipboard();
  const router = useRouter();

  const runAction = (): void => {
    if (format === "link") {
      copy(window.location.href);
      return;
    }
    const { href } = router.buildLocation({
      to: "/receipt/$transaction_id",
      params: { transaction_id: transfer.id },
    });
    window.open(href, "_blank", "noopener");
  };

  return (
    <Modal>
      <Button variant="outline">
        <ShareNetworkIcon size={16} aria-hidden />
        Share receipt
      </Button>
      <Modal.Backdrop>
        <Modal.Container>
          <Modal.Dialog className="gap-5 p-8 sm:max-w-[560px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading className="text-[28px] leading-9 font-medium text-bf-ink">
                Share receipt
              </Modal.Heading>
            </Modal.Header>
            <Modal.Body className="flex flex-col gap-4">
              <TransferReceipt transfer={transfer} account={account} />
              <ReceiptFormatPicker format={format} onChange={setFormat} />
            </Modal.Body>
            <Modal.Footer className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="lg" fullWidth slot="close">
                Cancel
              </Button>
              <Button size="lg" fullWidth onPress={runAction}>
                {format === "link" && isCopied ? "Link copied" : ACTION_LABELS[format]}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
};

export default ShareReceiptModal;
