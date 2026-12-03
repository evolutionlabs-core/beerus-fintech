import { Input, Label, TextField } from "@heroui/react";

import { NARRATION_MAX_LENGTH } from "#/lib/send";

type NarrationFieldProps = {
  value: string;
  onChange: (value: string) => void;
};

const NarrationField = ({ value, onChange }: NarrationFieldProps) => (
  <TextField
    value={value}
    onChange={onChange}
    maxLength={NARRATION_MAX_LENGTH}
    className="flex flex-col gap-2"
  >
    <Label className="text-bf-label text-bf-ink">
      Narration <span className="font-normal text-bf-ink-muted">(optional)</span>
    </Label>
    <Input placeholder="What's it for?" className="h-12 text-bf-body" />
  </TextField>
);

export default NarrationField;
