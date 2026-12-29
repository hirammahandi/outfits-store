import type { FC } from "react";
import { Text as RNText, type TextProps as RNTextProps } from "react-native";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./cn.utils";

const textVariants = cva("", {
  variants: {
    variant: {
      title: "text-2xl font-semibold text-foreground",
      subtitle: "text-lg font-medium text-foreground",
      body: "text-base text-foreground",
      caption: "text-sm text-muted",
      label: "text-sm font-medium text-foreground",
    },
  },
  defaultVariants: {
    variant: "body",
  },
});

type TextProps = RNTextProps &
  VariantProps<typeof textVariants> & {
    className?: string;
  };

export const Text: FC<TextProps> = ({ variant = "body", className, ...props }) => (
  <RNText className={cn(textVariants({ variant }), className)} {...props} />
);

export { textVariants };
