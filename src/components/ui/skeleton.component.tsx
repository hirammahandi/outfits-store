import type { FC } from "react";
import { View } from "react-native";
import { cn } from "./cn.utils";

type SkeletonProps = {
  className?: string;
};

export const Skeleton: FC<SkeletonProps> = ({ className }) => (
  <View className={cn("rounded-2xl bg-border", className)} />
);
