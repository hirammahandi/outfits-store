import {
  createContext,
  useContext,
  useMemo,
  useState,
  type FC,
  type PropsWithChildren,
} from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./cn.utils";
import { Text } from "./text.component";

const selectTriggerVariants = cva("h-12 justify-center rounded-2xl border bg-input px-4", {
  variants: {
    invalid: {
      true: "border-destructive",
      false: "border-border",
    },
  },
  defaultVariants: {
    invalid: false,
  },
});

const selectItemVariants = cva("rounded-2xl px-3 py-3", {
  variants: {
    selected: {
      true: "bg-primary/10",
      false: "",
    },
  },
  defaultVariants: {
    selected: false,
  },
});

const selectItemTextVariants = cva("", {
  variants: {
    selected: {
      true: "text-primary",
      false: "text-foreground",
    },
  },
  defaultVariants: {
    selected: false,
  },
});

type SelectContextValue = {
  value?: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  onValueChange?: (value: string) => void;
};

const SelectContext = createContext<SelectContextValue | null>(null);

const useSelectContext = () => {
  const context = useContext(SelectContext);
  if (!context) {
    throw new Error("Select components must be used within Select");
  }
  return context;
};

type SelectProps = PropsWithChildren<{
  value?: string;
  onValueChange?: (value: string) => void;
}>;

export const Select: FC<SelectProps> = ({ children, value, onValueChange }) => {
  const [open, setOpen] = useState(false);
  const contextValue = useMemo(
    () => ({ value, open, setOpen, onValueChange }),
    [value, open, onValueChange],
  );

  return <SelectContext.Provider value={contextValue}>{children}</SelectContext.Provider>;
};

type SelectTriggerProps = VariantProps<typeof selectTriggerVariants> & {
  placeholder?: string;
  displayValue?: string;
  className?: string;
};

export const SelectTrigger: FC<SelectTriggerProps> = ({
  placeholder = "Select",
  displayValue,
  invalid = false,
  className,
}) => {
  const { value, setOpen } = useSelectContext();
  const label = displayValue ?? value;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => setOpen(true)}
      className={cn(selectTriggerVariants({ invalid: Boolean(invalid) }), className)}
    >
      <Text className={label ? "text-foreground" : "text-muted"}>{label ?? placeholder}</Text>
    </Pressable>
  );
};

export const SelectContent: FC<PropsWithChildren<{ className?: string }>> = ({ children, className }) => {
  const { open, setOpen } = useSelectContext();

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <Pressable className="flex-1 justify-end bg-foreground/40" onPress={() => setOpen(false)}>
        <View className={cn("max-h-96 rounded-t-3xl bg-card p-4", className)}>
          <ScrollView>{children}</ScrollView>
        </View>
      </Pressable>
    </Modal>
  );
};

type SelectItemProps = {
  value: string;
  label: string;
};

export const SelectItem: FC<SelectItemProps> = ({ value, label }) => {
  const { value: selected, onValueChange, setOpen } = useSelectContext();
  const isSelected = selected === value;

  return (
    <Pressable
      onPress={() => {
        onValueChange?.(value);
        setOpen(false);
      }}
      className={selectItemVariants({ selected: isSelected })}
    >
      <Text className={selectItemTextVariants({ selected: isSelected })}>{label}</Text>
    </Pressable>
  );
};
