"use client";

import * as React from "react";
import {
  Controller,
  FormProvider,
  useFormContext,
  useFormState,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { cn } from "cn";

const FormFieldContext = React.createContext<{ name: string } | null>(null);
const FormItemContext = React.createContext<{ id: string } | null>(null);

function FormField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformedValues extends FieldValues = TFieldValues,
>(props: ControllerProps<TFieldValues, TName, TTransformedValues>) {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  );
}

function useFormField() {
  const field = React.useContext(FormFieldContext);
  const item = React.useContext(FormItemContext);
  const { getFieldState, control } = useFormContext();
  const state = useFormState({ control, name: field?.name });

  if (!field || !item) {
    throw new Error("Form field components must be used inside FormField and FormItem.");
  }

  const fieldState = getFieldState(field.name, state);
  return {
    id: item.id,
    name: field.name,
    error: fieldState.error,
    controlId: `${item.id}-control`,
    descriptionId: `${item.id}-description`,
    messageId: `${item.id}-message`,
  };
}

function FormItem({
  className,
  ...props
}: React.ComponentProps<typeof Field>) {
  const id = React.useId();
  const field = React.useContext(FormFieldContext);
  const { getFieldState, control } = useFormContext();
  const state = useFormState({ control, name: field?.name });

  if (!field) {
    throw new Error("FormItem must be used inside FormField.");
  }

  const invalid = getFieldState(field.name, state).invalid;

  return (
    <FormItemContext.Provider value={{ id }}>
      <Field
        className={cn("gap-2", className)}
        data-invalid={invalid || undefined}
        {...props}
      />
    </FormItemContext.Provider>
  );
}

function FormLabel({ className, ...props }: React.ComponentProps<typeof FieldLabel>) {
  const { controlId, error } = useFormField();
  return (
    <FieldLabel
      className={className}
      data-invalid={error ? true : undefined}
      htmlFor={controlId}
      {...props}
    />
  );
}

type FormControlProps = {
  children: React.ReactElement<{
    id?: string;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
  }>;
};

function FormControl({ children }: FormControlProps) {
  const { controlId, descriptionId, messageId, error } = useFormField();
  const describedBy = error ? `${descriptionId} ${messageId}` : descriptionId;

  return React.cloneElement(children, {
    id: controlId,
    "aria-describedby": describedBy,
    "aria-invalid": Boolean(error),
  });
}

function FormDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  const { descriptionId } = useFormField();
  return (
    <p
      className={cn("text-xs text-muted-foreground", className)}
      id={descriptionId}
      {...props}
    />
  );
}

function FormMessage({
  className,
  ...props
}: React.ComponentProps<typeof FieldError>) {
  const { error, messageId } = useFormField();
  if (!error?.message) return null;

  return (
    <FieldError
      className={cn(className)}
      id={messageId}
      {...props}
    >
      {error.message}
    </FieldError>
  );
}

const Form = FormProvider;

export {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
};
