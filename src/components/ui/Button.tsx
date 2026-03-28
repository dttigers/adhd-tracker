import { Pressable, PressableProps, ViewStyle } from "react-native";
import { AppText } from "./AppText";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps extends Omit<PressableProps, "style"> {
  label: string;
  variant?: ButtonVariant;
  className?: string;
}

const containerClasses: Record<ButtonVariant, string> = {
  primary: "bg-accent-primary rounded-pill px-6 py-3 items-center",
  secondary: "bg-surface-overlay rounded-soft px-6 py-3 items-center",
  ghost: "rounded-soft px-6 py-3 items-center",
};

const textVariantClasses: Record<ButtonVariant, string> = {
  primary: "font-sans-semibold text-surface-base text-base",
  secondary: "font-sans-semibold text-text-primary text-base",
  ghost: "font-sans-semibold text-accent-primary text-base",
};

/**
 * Button component with accent-primary styling for the primary variant.
 * Uses Pressable for press feedback and AppText for the label.
 */
export function Button({
  label,
  variant = "primary",
  className,
  ...props
}: ButtonProps) {
  const containerClass = className
    ? `${containerClasses[variant]} ${className}`
    : containerClasses[variant];

  return (
    <Pressable
      className={containerClass}
      style={({ pressed }): ViewStyle => ({
        opacity: pressed ? 0.75 : 1,
      })}
      {...props}
    >
      <AppText className={textVariantClasses[variant]}>{label}</AppText>
    </Pressable>
  );
}
