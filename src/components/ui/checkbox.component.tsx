import type { FC } from "react";
import { Pressable, View } from "react-native";
import { cn } from "./cn.utils";
import { Text } from "./text.component";

type CheckboxProps = {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
  className?: string;
};

export const Checkbox: FC<CheckboxProps> = ({ checked = false, onCheckedChange, label, className }) => (
  <Pressable
    accessibilityRole="checkbox"
    accessibilityState={{ checked }}
    onPress={() => onCheckedChange?.(!checked)}
    className={cn("flex-row items-center gap-2", className)}
  >
    <View
      className={cn(
        "h-5 w-5 items-center justify-center rounded-md border-2 border-muted",
        checked && "border-primary bg-primary",
      )}
    >
      {checked ? <Text className="text-xs text-primary-foreground">✓</Text> : null}
    </View>
    {label ? <Text>{label}</Text> : null}
  </Pressable>
);
