import type { FC, ReactNode } from "react";
import { View } from "react-native";
import { Button } from "./button.component";
import { Text } from "./text.component";

type EmptyStateProps = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
};

export const EmptyState: FC<EmptyStateProps> = ({ title, description, actionLabel, onAction, icon }) => (
  <View className="flex-1 items-center justify-center gap-3 px-6">
    {icon}
    <Text variant="subtitle" className="text-center">
      {title}
    </Text>
    <Text variant="caption" className="text-center">
      {description}
    </Text>
    {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} /> : null}
  </View>
);
