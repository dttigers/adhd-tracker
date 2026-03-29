import { View, Pressable } from 'react-native';
import { AppText } from '../ui/AppText';
import type { TimeRange } from '../../hooks/useInsights';

interface TimeRangeSelectorProps {
  value: TimeRange;
  onChange: (range: TimeRange) => void;
  className?: string;
}

const OPTIONS: { label: string; value: TimeRange }[] = [
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
  { label: 'All', value: 'all' },
];

/**
 * Segmented control for selecting insights time range.
 * Active segment uses accent-primary background; inactive is transparent.
 */
export function TimeRangeSelector({ value, onChange, className }: TimeRangeSelectorProps) {
  return (
    <View
      className={`flex-row bg-surface-raised rounded-lg overflow-hidden${className ? ` ${className}` : ''}`}
    >
      {OPTIONS.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`${option.label} time range`}
            className={`flex-1 py-2 items-center justify-center${
              isSelected ? ' bg-accent-primary rounded-lg' : ''
            }`}
          >
            <AppText
              variant="label"
              className={isSelected ? 'text-surface-base' : 'text-text-secondary'}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
