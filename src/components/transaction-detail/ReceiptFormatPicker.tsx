import { ToggleButton } from "@heroui/react";
import { FileIcon, ImageIcon, LinkIcon } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";

const RECEIPT_FORMATS = ["pdf", "image", "link"] as const;

type ReceiptFormat = (typeof RECEIPT_FORMATS)[number];

const FORMAT_OPTIONS = {
  pdf: { label: "PDF", icon: FileIcon },
  image: { label: "Image", icon: ImageIcon },
  link: { label: "Link", icon: LinkIcon },
} as const satisfies Record<ReceiptFormat, { label: string; icon: Icon }>;

const TILE_CLASSES =
  "h-auto w-full flex-col gap-2 rounded-bf-md border border-bf-line bg-bf-surface py-4 text-bf-button text-bf-ink hover:bg-bf-surface-muted data-[selected=true]:border-bf-ink data-[selected=true]:bg-bf-surface-muted data-[selected=true]:text-bf-ink";

type ReceiptFormatPickerProps = {
  format: ReceiptFormat;
  onChange: (format: ReceiptFormat) => void;
};

const ReceiptFormatPicker = ({ format, onChange }: ReceiptFormatPickerProps) => (
  <div role="group" aria-label="Receipt format" className="grid grid-cols-3 gap-2">
    {RECEIPT_FORMATS.map((id) => {
      const { label, icon: FormatIcon } = FORMAT_OPTIONS[id];
      return (
        <ToggleButton
          key={id}
          isSelected={format === id}
          onChange={() => onChange(id)}
          className={TILE_CLASSES}
        >
          <FormatIcon size={22} aria-hidden />
          {label}
        </ToggleButton>
      );
    })}
  </div>
);

export default ReceiptFormatPicker;
export type { ReceiptFormat };
