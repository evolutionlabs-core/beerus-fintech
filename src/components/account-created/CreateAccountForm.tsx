import { Button, FieldError, Input, Label, TextField } from "@heroui/react";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { FormEvent } from "react";

import { CUSTOMER_REF_PATTERN, createAccount } from "#/lib/account.functions";
import type { CreatedAccount } from "#/lib/types";

type CreateAccountFormProps = {
  onCreated: (account: CreatedAccount) => void;
};

type CreateAccountValues = {
  customerRef: string;
  name: string;
};

const validateCustomerRef = ({ value }: { value: string }): string | undefined =>
  CUSTOMER_REF_PATTERN.test(value.trim()) ? undefined : "Use 1 to 64 letters, digits, - or _.";

const validateName = ({ value }: { value: string }): string | undefined =>
  value.trim() ? undefined : "Enter your full name.";

const CreateAccountForm = ({ onCreated }: CreateAccountFormProps) => {
  const queryClient = useQueryClient();
  const create = useMutation({
    mutationFn: (values: CreateAccountValues) => createAccount({ data: values }),
    onSuccess: (account) => {
      queryClient.clear();
      onCreated(account);
    },
  });

  const form = useForm({
    defaultValues: { customerRef: "", name: "" } satisfies CreateAccountValues,
    onSubmit: ({ value }) => create.mutate(value),
  });

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    void form.handleSubmit();
  };

  return (
    <>
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-[28px] leading-9 font-normal tracking-[-0.01em] text-bf-ink">
          Create your account
        </h1>
        <p className="text-bf-body text-bf-ink-muted">
          Get your own account number that any bank can pay into.
        </p>
      </div>

      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <form.Field name="customerRef" validators={{ onBlur: validateCustomerRef }}>
          {(field) => (
            <TextField
              name={field.name}
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
              isInvalid={!field.state.meta.isValid}
              isRequired
              className="flex flex-col gap-2"
            >
              <Label className="text-bf-label text-bf-ink">Customer ID</Label>
              <Input
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={64}
                placeholder="cus_1234567890"
                className="h-12 text-bf-body"
              />
              <FieldError className="text-bf-meta text-bf-danger">
                {field.state.meta.errors[0]}
              </FieldError>
            </TextField>
          )}
        </form.Field>

        <form.Field name="name" validators={{ onBlur: validateName }}>
          {(field) => (
            <TextField
              name={field.name}
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
              isInvalid={!field.state.meta.isValid}
              isRequired
              className="flex flex-col gap-2"
            >
              <Label className="text-bf-label text-bf-ink">Full name</Label>
              <Input
                autoComplete="name"
                enterKeyHint="done"
                placeholder="Ada Obi"
                className="h-12 text-bf-body"
              />
              <FieldError className="text-bf-meta text-bf-danger">
                {field.state.meta.errors[0]}
              </FieldError>
            </TextField>
          )}
        </form.Field>

        {create.error && (
          <p role="alert" className="text-bf-label font-normal text-bf-danger">
            {create.error.message}
          </p>
        )}

        <Button type="submit" size="lg" fullWidth isPending={create.isPending} className="h-12">
          {create.isPending ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </>
  );
};

export default CreateAccountForm;
