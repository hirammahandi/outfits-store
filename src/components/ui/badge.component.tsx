import type { FC, PropsWithChildren } from "react";
import { View } from "react-native";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./cn.utils";
import { Text } from "./text.component";

const badgeVariants = cva("self-start rounded-full px-2.5 py-1", {
  variants: {
    tone: {
      default: "bg-primary/15",
      secondary: "bg-secondary/20",
      accent: "bg-accent/20",
    },
  },
  defaultVariants: {
    tone: "default",
  },
});

type BadgeProps = PropsWithChildren<
  VariantProps<typeof badgeVariants> & {
    className?: string;
  }
>;

export const Badge: FC<BadgeProps> = ({ children, className, tone = "default" }) => (
  <View className={cn(badgeVariants({ tone }), className)}>
    <Text variant="caption" className="text-foreground">
      {children}
    </Text>
  </View>
);

export { badgeVariants };
