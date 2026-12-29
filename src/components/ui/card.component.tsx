import type { FC, PropsWithChildren } from "react";
import { View, type ViewProps } from "react-native";
import { cn } from "./cn.utils";
import { Text } from "./text.component";

type CardProps = PropsWithChildren<ViewProps>;

export const Card: FC<CardProps> = ({ children, className, ...props }) => (
  <View className={cn("rounded-3xl border border-border bg-card p-4", className)} {...props}>
    {children}
  </View>
);

export const CardHeader: FC<CardProps> = ({ children, className, ...props }) => (
  <View className={cn("mb-3 gap-1", className)} {...props}>
    {children}
  </View>
);

export const CardTitle: FC<PropsWithChildren<{ className?: string }>> = ({ children, className }) => (
  <Text variant="subtitle" className={className}>
    {children}
  </Text>
);

export const CardDescription: FC<PropsWithChildren<{ className?: string }>> = ({ children, className }) => (
  <Text variant="caption" className={className}>
    {children}
  </Text>
);

export const CardContent: FC<CardProps> = ({ children, className, ...props }) => (
  <View className={cn("gap-3", className)} {...props}>
    {children}
  </View>
);

export const CardFooter: FC<CardProps> = ({ children, className, ...props }) => (
  <View className={cn("mt-3 flex-row items-center gap-2", className)} {...props}>
    {children}
  </View>
);
