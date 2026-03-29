import { View } from 'react-native';
import { AppText } from '../ui/AppText';

interface DaySectionHeaderProps {
  date: string; // ISO date string YYYY-MM-DD
}

function formatDayLabel(dateStr: string): string {
  const today = new Date();
  const todayStr = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = [
    yesterday.getFullYear(),
    String(yesterday.getMonth() + 1).padStart(2, '0'),
    String(yesterday.getDate()).padStart(2, '0'),
  ].join('-');

  if (dateStr === todayStr) return 'Today';
  if (dateStr === yesterdayStr) return 'Yesterday';

  // Parse YYYY-MM-DD safely without timezone shift
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
}

/**
 * Day section header for timeline grouping.
 * Sticky behavior provided by FlashList stickyHeaderIndices in parent.
 */
export function DaySectionHeader({ date }: DaySectionHeaderProps) {
  return (
    <View className="px-4 pt-4 pb-1 bg-surface-base">
      <AppText variant="label" className="text-text-secondary text-xs uppercase tracking-wider">
        {formatDayLabel(date)}
      </AppText>
    </View>
  );
}
