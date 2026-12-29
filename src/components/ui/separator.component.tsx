import type { FC } from "react";
import { View } from "react-native";
import { cn } from "./cn.utils";

type SeparatorProps = {
  className?: string;
};

export const Separator: FC<SeparatorProps> = ({ className }) => (
  <View className={cn("h-px w-full bg-border", className)} />
);
