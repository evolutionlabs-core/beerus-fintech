import { Button, FieldError, Input, Label, TextField } from "@heroui/react";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { FormEvent } from "react";

import { createAccount } from "#/lib/account.functions";
import { PIN_LENGTH, PIN_PATTERN } from "#/lib/pin";
import type { CreatedAccount } from "#/lib/types";

type CreateAccountFormProps = {
  onCreated: (account: CreatedAccount) => void;
};

type CreateAccountValues = {
  name: string;
  pin: string;
};

const validatePin = ({ value }: { value: string }): string | undefined =>
  PIN_PATTERN.test(value) ? undefined : "Use exactly 4 digits.";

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
    defaultValues: { name: "", pin: "" } satisfies CreateAccountValues,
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
              <Input autoComplete="name" placeholder="Ada Obi" className="h-12 text-bf-body" />
              <FieldError className="text-bf-meta text-bf-danger">
                {field.state.meta.errors[0]}
              </FieldError>
            </TextField>
          )}
        </form.Field>

        <form.Field name="pin" validators={{ onBlur: validatePin }}>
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
              <Label className="text-bf-label text-bf-ink">Transfer PIN</Label>
              <Input
                autoComplete="new-password"
                inputMode="numeric"
                maxLength={PIN_LENGTH}
                enterKeyHint="done"
                placeholder="4 digits"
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

      <p className="text-center text-bf-label font-normal text-bf-ink-muted">
        Already have an account?{" "}
        <Link to="/log-in" className="text-bf-ink underline">
          Log in
        </Link>
      </p>
    </>
  );
};

export default CreateAccountForm;
