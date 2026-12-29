import {
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useMemo,
  useState,
  type FC,
  type PropsWithChildren,
  type ReactElement,
  type ReactNode,
} from "react";
import { Modal, Pressable, View } from "react-native";
import { cn } from "./cn.utils";
import { Text } from "./text.component";

type DialogContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const DialogContext = createContext<DialogContextValue | null>(null);

const useDialogContext = () => {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error("Dialog components must be used within Dialog");
  }
  return context;
};

type DialogProps = PropsWithChildren<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}>;

type DialogTriggerProps = {
  asChild?: boolean;
  children: ReactNode;
};

export const Dialog: FC<DialogProps> = ({ children, open, onOpenChange }) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = open !== undefined;
  const currentOpen = isControlled ? open : uncontrolledOpen;

  const setOpen = (nextOpen: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  };

  const value = useMemo(() => ({ open: currentOpen, setOpen }), [currentOpen]);

  return <DialogContext.Provider value={value}>{children}</DialogContext.Provider>;
};

export const DialogTrigger: FC<DialogTriggerProps> = ({ asChild, children }) => {
  const { setOpen } = useDialogContext();

  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ onPress?: () => void }>;
    return cloneElement(child, {
      onPress: () => {
        child.props.onPress?.();
        setOpen(true);
      },
    });
  }

  return <Pressable onPress={() => setOpen(true)}>{children}</Pressable>;
};

export const DialogContent: FC<PropsWithChildren<{ className?: string }>> = ({ children, className }) => {
  const { open, setOpen } = useDialogContext();

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <Pressable className="flex-1 items-center justify-center bg-foreground/40 px-5" onPress={() => setOpen(false)}>
        <Pressable className={cn("w-full rounded-3xl bg-card p-5", className)} onPress={() => undefined}>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export const DialogHeader: FC<PropsWithChildren<{ className?: string }>> = ({ children, className }) => (
  <View className={cn("mb-3 gap-1", className)}>{children}</View>
);

export const DialogTitle: FC<PropsWithChildren<{ className?: string }>> = ({ children, className }) => (
  <Text variant="subtitle" className={className}>
    {children}
  </Text>
);

export const DialogDescription: FC<PropsWithChildren<{ className?: string }>> = ({ children, className }) => (
  <Text variant="caption" className={className}>
    {children}
  </Text>
);

export const DialogFooter: FC<PropsWithChildren<{ className?: string }>> = ({ children, className }) => (
  <View className={cn("mt-4 flex-row justify-end gap-2", className)}>{children}</View>
);

type DialogCloseProps = {
  asChild?: boolean;
  children: ReactNode;
};

export const DialogClose: FC<DialogCloseProps> = ({ asChild, children }) => {
  const { setOpen } = useDialogContext();

  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ onPress?: () => void }>;
    return cloneElement(child, {
      onPress: () => {
        child.props.onPress?.();
        setOpen(false);
      },
    });
  }

  return <Pressable onPress={() => setOpen(false)}>{children}</Pressable>;
};
