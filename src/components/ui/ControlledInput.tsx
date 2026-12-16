import React, { useState } from 'react';
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import {
  Platform,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
  type ViewProps,
} from 'react-native';
import { useCSSVariable } from 'uniwind';
import { cn } from '../../utils/cn';

export function Field({
  className,
  ...props
}: ViewProps & { className?: string }) {
  return <View {...props} className={cn('gap-1.5', className)} />;
}

export function FieldLabel({
  className,
  ...props
}: TextProps & { className?: string }) {
  return (
    <Text
      {...props}
      className={cn(
        'font-heading text-xs text-foreground-secondary px-1',
        className
      )}
    />
  );
}

export function FieldDescription({
  className,
  ...props
}: TextProps & { className?: string }) {
  return (
    <Text
      {...props}
      className={cn('font-body text-xs text-muted px-1', className)}
    />
  );
}

export function FieldError({
  message,
  className,
}: {
  message?: string;
  className?: string;
}) {
  if (!message) return null;
  return (
    <Text
      accessibilityRole="alert"
      className={cn('font-body-semibold text-xs text-danger px-1', className)}
    >
      {message}
    </Text>
  );
}

export interface ControlledInputProps<
  T extends FieldValues,
  TTransformed extends FieldValues = T,
> extends Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur'> {
  control: Control<T, any, TTransformed>;
  name: FieldPath<T>;
  label?: string;
  description?: string;
  containerClassName?: string;
  inputClassName?: string;
}

export function ControlledInput<
  T extends FieldValues,
  TTransformed extends FieldValues = T,
>({
  control,
  name,
  label,
  description,
  containerClassName,
  inputClassName,
  multiline,
  style,
  ...inputProps
}: ControlledInputProps<T, TTransformed>) {
  const [focused, setFocused] = useState(false);
  const [mutedColor, borderStrong] = useCSSVariable([
    '--color-muted',
    '--color-border-strong',
  ]);

  const webCleanStyle =
    Platform.OS === 'web'
      ? ({ outlineStyle: 'none', resize: 'none' } as Record<string, string>)
      : undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({
        field: { onChange, onBlur, value },
        fieldState: { error },
      }) => (
        <Field className={containerClassName}>
          {label ? <FieldLabel>{label}</FieldLabel> : null}
          <TextInput
            {...inputProps}
            multiline={multiline}
            value={value === undefined || value === null ? '' : String(value)}
            onChangeText={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              onBlur();
            }}
            placeholderTextColor={String(mutedColor ?? '')}
            selectionColor={String(borderStrong ?? '')}
            textAlignVertical={multiline ? 'top' : 'center'}
            style={[webCleanStyle as never, style]}
            className={cn(
              'rounded-xl bg-surface px-4 py-3.5 font-heading text-base text-foreground border',
              multiline ? 'min-h-[112px] pt-4' : 'h-[52px]',
              error
                ? 'border-danger bg-danger-soft/30'
                : focused
                  ? 'border-border-strong'
                  : 'border-border',
              inputClassName
            )}
          />
          {description && !error ? (
            <FieldDescription>{description}</FieldDescription>
          ) : null}
          <FieldError message={error?.message} />
        </Field>
      )}
    />
  );
}
