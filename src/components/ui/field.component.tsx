import type { FC, PropsWithChildren, ReactNode } from "react";
import { View, type ViewProps } from "react-native";
import { cn } from "./cn.utils";
import { Text } from "./text.component";

type FieldProps = PropsWithChildren<
  ViewProps & {
    "data-invalid"?: boolean;
  }
>;

type FieldLabelProps = PropsWithChildren<{
  htmlFor?: string;
  required?: boolean;
  className?: string;
}>;

type FieldErrorItem = {
  message?: string;
};

type FieldErrorProps = {
  errors?: Array<FieldErrorItem | undefined>;
  children?: ReactNode;
  className?: string;
};

export const Field: FC<FieldProps> = ({ children, className, "data-invalid": _invalid, ...props }) => (
  <View className={cn("gap-1.5", className)} {...props}>
    {children}
  </View>
);

export const FieldLabel: FC<FieldLabelProps> = ({ children, htmlFor, required, className }) => (
  <Text nativeID={htmlFor} variant="label" className={className}>
    {children}
    {required ? (
      <Text className="text-destructive" accessibilityElementsHidden>
        {" "}
        *
      </Text>
    ) : null}
  </Text>
);

export const FieldError: FC<FieldErrorProps> = ({ errors, children, className }) => {
  const messages = (errors ?? [])
    .map((error) => error?.message)
    .filter((message): message is string => Boolean(message));

  if (!children && messages.length === 0) {
    return null;
  }

  return (
    <View className={cn("gap-1", className)}>
      {children ? <Text className="text-sm text-destructive">{children}</Text> : null}
      {messages.map((message) => (
        <Text key={message} className="text-sm text-destructive">
          {message}
        </Text>
      ))}
    </View>
  );
};

export const FieldGroup: FC<PropsWithChildren<{ className?: string }>> = ({ children, className }) => (
  <View className={cn("gap-4", className)}>{children}</View>
);
