import type { FC } from "react";
import { ActivityIndicator, View } from "react-native";
import { Text } from "./text.component";

type SpinnerProps = {
  label?: string;
};

export const Spinner: FC<SpinnerProps> = ({ label }) => (
  <View className="items-center justify-center gap-2 py-6">
    <ActivityIndicator colorClassName="accent-primary" />
    {label ? <Text variant="caption">{label}</Text> : null}
  </View>
);
