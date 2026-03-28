import { Text, TextProps } from "react-native";

type TextVariant = "body" | "heading" | "label" | "caption" | "muted";

const variantClasses: Record<TextVariant, string> = {
  body: "font-sans text-base text-text-primary leading-relaxed",
  heading: "font-heading-bold text-xl text-text-primary",
  label: "font-sans-semibold text-sm text-text-primary",
  caption: "font-sans text-xs text-text-secondary",
  muted: "font-sans text-sm text-text-muted",
};

interface AppTextProps extends TextProps {
  variant?: TextVariant;
  className?: string;
}

/**
 * Typography primitive with variant support.
 * Wraps React Native Text with NativeWind className support and design-system variants.
 */
export function AppText({
  variant = "body",
  className,
  children,
  ...props
}: AppTextProps) {
  const variantClass = variantClasses[variant];
  const combinedClass = className
    ? `${variantClass} ${className}`
    : variantClass;

  return (
    <Text className={combinedClass} {...props}>
      {children}
    </Text>
  );
}
