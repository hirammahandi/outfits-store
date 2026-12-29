import type { FC } from "react";
import { TextInput, type TextInputProps } from "react-native";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./cn.utils";

const inputVariants = cva("h-12 rounded-2xl border bg-input px-4 text-base text-foreground", {
  variants: {
    invalid: {
      true: "border-destructive",
      false: "border-border",
    },
  },
  defaultVariants: {
    invalid: false,
  },
});

type InputProps = TextInputProps &
  VariantProps<typeof inputVariants> & {
    acceptSingleSpace?: boolean;
    onChange?: (value: string) => void;
  };

const sanitizeSingleSpace = (value: string) => value.replace(/^\s+/, "").replace(/\s{2,}/g, " ");

export const Input: FC<InputProps> = ({
  className,
  invalid = false,
  acceptSingleSpace = false,
  onChange,
  onChangeText,
  onBlur,
  ...props
}) => {
  const handleChangeText = (value: string) => {
    const nextValue = acceptSingleSpace ? sanitizeSingleSpace(value) : value;
    onChangeText?.(nextValue);
    onChange?.(nextValue);
  };

  const handleBlur: TextInputProps["onBlur"] = (event) => {
    if (acceptSingleSpace && typeof props.value === "string") {
      const trimmed = props.value.trim();
      onChangeText?.(trimmed);
      onChange?.(trimmed);
    }
    onBlur?.(event);
  };

  return (
    <TextInput
      placeholderTextColorClassName="accent-muted"
      className={cn(inputVariants({ invalid: Boolean(invalid) }), className)}
      onChangeText={handleChangeText}
      onBlur={handleBlur}
      {...props}
    />
  );
};

export { inputVariants };
