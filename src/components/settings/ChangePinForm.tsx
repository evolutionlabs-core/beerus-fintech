import { Button, FieldError, Input, Label, TextField } from "@heroui/react";
import { useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import type { FormEvent } from "react";

import { PIN_LENGTH, PIN_PATTERN } from "#/lib/pin";
import { changePin } from "#/lib/pin.functions";

type ChangePinValues = {
  currentPin: string;
  newPin: string;
  confirmPin: string;
};

type PinFieldName = keyof ChangePinValues;

const PIN_FIELDS: { name: PinFieldName; label: string; autoComplete: string }[] = [
  { name: "currentPin", label: "Current PIN", autoComplete: "current-password" },
  { name: "newPin", label: "New PIN", autoComplete: "new-password" },
  { name: "confirmPin", label: "Confirm new PIN", autoComplete: "new-password" },
];

const EMPTY: ChangePinValues = { currentPin: "", newPin: "", confirmPin: "" };

const validatePin = ({ value }: { value: string }): string | undefined =>
  PIN_PATTERN.test(value) ? undefined : "Use exactly 4 digits.";

const ChangePinForm = () => {
  const change = useMutation({
    mutationFn: ({ currentPin, newPin }: ChangePinValues) =>
      changePin({ data: { currentPin, newPin } }),
    onSuccess: () => form.reset(),
  });

  const form = useForm({
    defaultValues: EMPTY,
    validators: {
      onSubmit: ({ value }) =>
        value.newPin === value.confirmPin
          ? undefined
          : { fields: { confirmPin: "The new PINs don't match." } },
    },
    onSubmit: ({ value }) => change.mutate(value),
  });

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    change.reset();
    void form.handleSubmit();
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      {PIN_FIELDS.map(({ name, label, autoComplete }) => (
        <form.Field key={name} name={name} validators={{ onBlur: validatePin }}>
          {(field) => (
            <TextField
              name={field.name}
              type="password"
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
              isInvalid={!field.state.meta.isValid}
              isRequired
              className="flex flex-col gap-2"
            >
              <Label className="text-bf-label text-bf-ink">{label}</Label>
              <Input
                autoComplete={autoComplete}
                inputMode="numeric"
                maxLength={PIN_LENGTH}
                placeholder="4 digits"
                className="h-12 text-bf-body"
              />
              <FieldError className="text-bf-meta text-bf-danger">
                {field.state.meta.errors[0]}
              </FieldError>
            </TextField>
          )}
        </form.Field>
      ))}

      {change.error && (
        <p role="alert" className="text-bf-label font-normal text-bf-danger">
          {change.error.message}
        </p>
      )}
      {change.isSuccess && (
        <p role="status" className="text-bf-label font-normal text-bf-credit">
          Your PIN has been changed.
        </p>
      )}

      <Button type="submit" size="lg" isPending={change.isPending} className="h-12 self-start">
        {change.isPending ? "Changing PIN…" : "Change PIN"}
      </Button>
    </form>
  );
};

export default ChangePinForm;
