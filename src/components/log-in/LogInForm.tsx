import { Button, FieldError, Input, Label, TextField } from "@heroui/react";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import type { FormEvent } from "react";

import { PIN_LENGTH, PIN_PATTERN } from "#/lib/pin";
import { isAccountNumber } from "#/lib/send";
import { logIn } from "#/lib/session.functions";

type LogInValues = {
  accountNumber: string;
  pin: string;
};

const validateAccountNumber = ({ value }: { value: string }): string | undefined =>
  isAccountNumber(value.trim()) ? undefined : "Use your 10-digit account number.";

const validatePin = ({ value }: { value: string }): string | undefined =>
  PIN_PATTERN.test(value) ? undefined : "Use exactly 4 digits.";

const LogInForm = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const login = useMutation({
    mutationFn: (values: LogInValues) => logIn({ data: values }),
    onSuccess: () => {
      queryClient.clear();
      void navigate({ to: "/home", replace: true });
    },
  });

  const form = useForm({
    defaultValues: { accountNumber: "", pin: "" } satisfies LogInValues,
    onSubmit: ({ value }) => login.mutate(value),
  });

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    void form.handleSubmit();
  };

  return (
    <>
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-[28px] leading-9 font-normal tracking-[-0.01em] text-bf-ink">Log in</h1>
        <p className="text-bf-body text-bf-ink-muted">Use your account number and PIN.</p>
      </div>

      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <form.Field name="accountNumber" validators={{ onBlur: validateAccountNumber }}>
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
              <Label className="text-bf-label text-bf-ink">Account number</Label>
              <Input
                autoComplete="username"
                inputMode="numeric"
                maxLength={10}
                placeholder="0000000021"
                className="h-12 text-bf-body"
              />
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
              <Label className="text-bf-label text-bf-ink">PIN</Label>
              <Input
                autoComplete="current-password"
                inputMode="numeric"
                maxLength={PIN_LENGTH}
                enterKeyHint="go"
                placeholder="4 digits"
                className="h-12 text-bf-body"
              />
              <FieldError className="text-bf-meta text-bf-danger">
                {field.state.meta.errors[0]}
              </FieldError>
            </TextField>
          )}
        </form.Field>

        {login.error && (
          <p role="alert" className="text-bf-label font-normal text-bf-danger">
            {login.error.message}
          </p>
        )}

        <Button type="submit" size="lg" fullWidth isPending={login.isPending} className="h-12">
          {login.isPending ? "Logging in…" : "Log in"}
        </Button>
      </form>

      <p className="text-center text-bf-label font-normal text-bf-ink-muted">
        New here?{" "}
        <Link to="/create-account" className="text-bf-ink underline">
          Create an account
        </Link>
      </p>
    </>
  );
};

export default LogInForm;
