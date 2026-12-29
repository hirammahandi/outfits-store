import type { FC } from "react";
import { Pressable } from "react-native";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./cn.utils";
import { Text } from "./text.component";

const chipVariants = cva("rounded-full border px-3 py-2", {
  variants: {
    selected: {
      true: "border-primary bg-primary",
      false: "border-border bg-card",
    },
  },
  defaultVariants: {
    selected: false,
  },
});

const chipTextVariants = cva("", {
  variants: {
    selected: {
      true: "text-primary-foreground",
      false: "text-foreground",
    },
  },
  defaultVariants: {
    selected: false,
  },
});

type ChipProps = VariantProps<typeof chipVariants> & {
  label: string;
  onPress?: () => void;
  className?: string;
};

export const Chip: FC<ChipProps> = ({ label, selected = false, onPress, className }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected: Boolean(selected) }}
    onPress={onPress}
    className={cn(chipVariants({ selected: Boolean(selected) }), className)}
  >
    <Text className={chipTextVariants({ selected: Boolean(selected) })}>{label}</Text>
  </Pressable>
);

export { chipVariants };
