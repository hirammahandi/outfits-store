import type { FC, PropsWithChildren } from "react";
import { View, type ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import { cn } from "./cn.utils";

const StyledSafeAreaView = withUniwind(SafeAreaView);

type ScreenProps = PropsWithChildren<
  ViewProps & {
    padded?: boolean;
  }
>;

export const Screen: FC<ScreenProps> = ({ children, className, padded = true, ...props }) => (
  <StyledSafeAreaView className="flex-1 bg-background">
    <View className={cn("flex-1", padded && "px-4 py-3", className)} {...props}>
      {children}
    </View>
  </StyledSafeAreaView>
);
