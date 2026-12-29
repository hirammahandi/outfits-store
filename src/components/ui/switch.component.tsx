import type { FC } from "react";
import { Switch as RNSwitch, View } from "react-native";
import { Text } from "./text.component";

type SwitchProps = {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
};

export const Switch: FC<SwitchProps> = ({ checked = false, onCheckedChange, label }) => (
  <View className="flex-row items-center justify-between gap-3">
    {label ? <Text>{label}</Text> : null}
    <RNSwitch
      value={checked}
      onValueChange={onCheckedChange}
      trackColorOnClassName="accent-primary"
      trackColorOffClassName="accent-border"
      thumbColorClassName="accent-card"
    />
  </View>
);
