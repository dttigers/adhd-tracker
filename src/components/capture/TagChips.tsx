import { View, ScrollView, Pressable } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';
import { TAG_CATEGORIES, TAGS, getTagsByCategory } from '@/src/constants/tags';

interface TagChipsProps {
  selectedTagIds: string[];
  onTagsChange: (tagIds: string[]) => void;
}

/**
 * Tag chips organized by category.
 * Each category is a labeled row of horizontally scrollable chips.
 * Multi-select: tap to toggle; chips are active (accent) or inactive (surface).
 */
export function TagChips({ selectedTagIds, onTagsChange }: TagChipsProps) {
  const toggleTag = (tagId: string) => {
    if (selectedTagIds.includes(tagId)) {
      onTagsChange(selectedTagIds.filter((id) => id !== tagId));
    } else {
      onTagsChange([...selectedTagIds, tagId]);
    }
  };

  return (
    <View className="gap-3">
      {TAG_CATEGORIES.map((category) => {
        const tags = getTagsByCategory(category);
        const categoryLabel =
          category.charAt(0).toUpperCase() + category.slice(1);
        return (
          <View key={category}>
            <AppText variant="label" className="text-text-muted mb-1.5 capitalize">
              {categoryLabel}
            </AppText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 6 }}
            >
              {tags.map((tag) => {
                const isSelected = selectedTagIds.includes(tag.id);
                return (
                  <Pressable
                    key={tag.id}
                    onPress={() => toggleTag(tag.id)}
                    className={`flex-row items-center rounded-pill px-3 py-1.5 ${
                      isSelected ? 'bg-accent-primary' : 'bg-surface-overlay'
                    }`}
                    style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                    accessibilityLabel={`${tag.label} tag${isSelected ? ', selected' : ''}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <AppText style={{ fontSize: 14 }} className="mr-1">
                      {tag.emoji}
                    </AppText>
                    <AppText
                      variant="caption"
                      className={`${isSelected ? 'text-surface-base' : 'text-text-secondary'} font-sans-semibold`}
                    >
                      {tag.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        );
      })}
    </View>
  );
}
