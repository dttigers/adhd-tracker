import { View, ViewProps } from "react-native";

interface CardProps extends ViewProps {
  className?: string;
}

/**
 * Card component with surface.raised background and rounded corners.
 * Use as a container for grouped content in the app.
 */
export function Card({ className, children, ...props }: CardProps) {
  const combinedClass = className
    ? `bg-surface-raised rounded-card p-4 ${className}`
    : "bg-surface-raised rounded-card p-4";

  return (
    <View className={combinedClass} {...props}>
      {children}
    </View>
  );
}
