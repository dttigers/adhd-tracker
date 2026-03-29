import { View, TextInput, Pressable } from 'react-native';
import { AppText } from '../ui/AppText';

interface SearchBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  onClear: () => void;
}

/**
 * Sticky search bar at the top of the timeline.
 * Debounce is handled by the parent, not this component.
 */
export function SearchBar({ query, onQueryChange, onClear }: SearchBarProps) {
  return (
    <View className="px-4 py-3 bg-surface-base">
      <View className="flex-row items-center bg-surface-overlay rounded-xl px-3 py-2">
        {/* Search icon */}
        <AppText variant="body" className="text-text-muted text-base mr-2">
          {'\u{1F50D}'}
        </AppText>
        <TextInput
          className="flex-1 font-sans text-base text-text-primary"
          placeholder="Search your moments..."
          placeholderTextColor="#7A6A5A"
          value={query}
          onChangeText={onQueryChange}
          returnKeyType="search"
          clearButtonMode="never"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {query.length > 0 && (
          <Pressable
            onPress={onClear}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <AppText variant="body" className="text-text-muted text-base ml-2">
              ✕
            </AppText>
          </Pressable>
        )}
      </View>
    </View>
  );
}
