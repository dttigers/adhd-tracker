import { useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useActionSheet } from '@expo/react-native-action-sheet';
import { SelectMoment } from '../../db/schema';
import { AppText } from '../ui/AppText';
import { DaySectionHeader } from './DaySectionHeader';
import { TimelineEntry } from './TimelineEntry';
import { TimelineEntryExpanded } from './TimelineEntryExpanded';

type ListItem =
  | { type: 'header'; date: string }
  | { type: 'entry'; moment: SelectMoment };

interface TimelineProps {
  moments: SelectMoment[];
  onEdit: (moment: SelectMoment) => void;
  onDelete: (moment: SelectMoment) => void;
  loading: boolean;
  isSearching?: boolean;
}

function getDateKey(timestampMs: number): string {
  const d = new Date(timestampMs);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

function buildListData(moments: SelectMoment[]): {
  items: ListItem[];
  stickyIndices: number[];
} {
  const items: ListItem[] = [];
  const stickyIndices: number[] = [];
  let currentDate = '';

  for (const moment of moments) {
    const dateKey = getDateKey(moment.createdAt);
    if (dateKey !== currentDate) {
      currentDate = dateKey;
      stickyIndices.push(items.length);
      items.push({ type: 'header', date: dateKey });
    }
    items.push({ type: 'entry', moment });
  }

  return { items, stickyIndices };
}

/**
 * Virtualized FlashList timeline with day-grouped headers, expandable entries,
 * and long-press context menu for edit/delete.
 */
export function Timeline({
  moments,
  onEdit,
  onDelete,
  loading,
  isSearching = false,
}: TimelineProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { showActionSheetWithOptions } = useActionSheet();

  const handleLongPress = (moment: SelectMoment) => {
    showActionSheetWithOptions(
      {
        options: ['Edit', 'Delete', 'Cancel'],
        cancelButtonIndex: 2,
        destructiveButtonIndex: 1,
        title: 'What would you like to do?',
      },
      (selectedIndex) => {
        if (selectedIndex === 0) {
          onEdit(moment);
        } else if (selectedIndex === 1) {
          onDelete(moment);
        }
        // index 2 = Cancel, no-op
      }
    );
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="small" color="#C8956C" />
      </View>
    );
  }

  if (moments.length === 0) {
    return (
      <View className="flex-1 items-center justify-center px-8">
        <AppText variant="body" className="text-text-muted text-center">
          {isSearching
            ? 'No moments matched your search'
            : 'Your moments will appear here'}
        </AppText>
      </View>
    );
  }

  const { items, stickyIndices } = buildListData(moments);

  return (
    <FlashList
      data={items}
      keyExtractor={(item, index) =>
        item.type === 'header' ? `header-${item.date}` : `entry-${item.moment.id}-${index}`
      }
      stickyHeaderIndices={stickyIndices}
      getItemType={(item) => item.type}
      renderItem={({ item }) => {
        if (item.type === 'header') {
          return <DaySectionHeader date={item.date} />;
        }

        const moment = item.moment;
        const isExpanded = expandedId === moment.id;

        if (isExpanded) {
          return (
            <TimelineEntryExpanded
              moment={moment}
              onEdit={() => {
                setExpandedId(null);
                onEdit(moment);
              }}
              onDelete={() => {
                setExpandedId(null);
                onDelete(moment);
              }}
              onCollapse={() => setExpandedId(null)}
            />
          );
        }

        return (
          <TimelineEntry
            moment={moment}
            onPress={() =>
              setExpandedId((prev) => (prev === moment.id ? null : moment.id))
            }
            onLongPress={() => handleLongPress(moment)}
          />
        );
      }}
      contentContainerStyle={{ paddingBottom: 24 }}
    />
  );
}
