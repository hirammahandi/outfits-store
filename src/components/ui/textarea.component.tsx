import type { FC } from "react";
import { TextInput, type TextInputProps } from "react-native";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./cn.utils";

const textareaVariants = cva("min-h-24 rounded-2xl border bg-input px-4 py-3 text-base text-foreground", {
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

type TextareaProps = TextInputProps &
  VariantProps<typeof textareaVariants> & {
    acceptSingleSpace?: boolean;
    onChange?: (value: string) => void;
  };

const sanitizeSingleSpace = (value: string) => value.replace(/^\s+/, "").replace(/\s{2,}/g, " ");

export const Textarea: FC<TextareaProps> = ({
  className,
  invalid = false,
  acceptSingleSpace = false,
  onChange,
  onChangeText,
  ...props
}) => {
  const handleChangeText = (value: string) => {
    const nextValue = acceptSingleSpace ? sanitizeSingleSpace(value) : value;
    onChangeText?.(nextValue);
    onChange?.(nextValue);
  };

  return (
    <TextInput
      multiline
      textAlignVertical="top"
      placeholderTextColorClassName="accent-muted"
      className={cn(textareaVariants({ invalid: Boolean(invalid) }), className)}
      onChangeText={handleChangeText}
      {...props}
    />
  );
};

export { textareaVariants };
