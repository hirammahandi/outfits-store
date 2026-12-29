import type { FC, PropsWithChildren } from "react";
import { Pressable, type PressableProps } from "react-native";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./cn.utils";
import { Text } from "./text.component";

const buttonVariants = cva("items-center justify-center rounded-2xl", {
  variants: {
    variant: {
      default: "bg-primary",
      secondary: "bg-secondary",
      outline: "border border-border bg-card",
      ghost: "bg-transparent",
      destructive: "bg-destructive",
    },
    size: {
      default: "h-12 px-4",
      sm: "h-10 px-3",
      lg: "h-14 px-5",
    },
    disabled: {
      true: "opacity-50",
      false: "",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
    disabled: false,
  },
});

const buttonTextVariants = cva("font-semibold", {
  variants: {
    variant: {
      default: "text-primary-foreground",
      secondary: "text-secondary-foreground",
      outline: "text-foreground",
      ghost: "text-foreground",
      destructive: "text-destructive-foreground",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

type ButtonProps = PropsWithChildren<
  PressableProps &
    VariantProps<typeof buttonVariants> & {
      label?: string;
    }
>;

export const Button: FC<ButtonProps> = ({
  children,
  className,
  variant = "default",
  size = "default",
  label,
  disabled,
  ...props
}) => (
  <Pressable
    accessibilityRole="button"
    disabled={disabled}
    className={cn(buttonVariants({ variant, size, disabled: Boolean(disabled) }), className)}
    {...props}
  >
    {label ? <Text className={buttonTextVariants({ variant })}>{label}</Text> : children}
  </Pressable>
);

export { buttonVariants, buttonTextVariants };
