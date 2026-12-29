import type { FC } from "react";
import { Image as ExpoImage, type ImageProps as ExpoImageProps } from "expo-image";
import { withUniwind } from "uniwind";
import { cn } from "./cn.utils";

const StyledImage = withUniwind(ExpoImage);

type ImageProps = ExpoImageProps & {
  className?: string;
};

export const Image: FC<ImageProps> = ({ className, ...props }) => (
  <StyledImage className={cn("bg-border", className)} contentFit="cover" {...props} />
);
