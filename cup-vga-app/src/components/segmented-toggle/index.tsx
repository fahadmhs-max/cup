import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  LayoutChangeEvent,
  I18nManager,
} from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

interface Option<T extends string> {
  label: string;
  value: T;
}

interface SegmentedToggleProps<T extends string> {
  options: Option<T>[];
  value: T;
  onChange: (val: T) => void;
}

const PADDING = 4;

const SegmentedToggle = <T extends string>({
  options,
  value,
  onChange,
}: SegmentedToggleProps<T>) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const [containerWidth, setContainerWidth] = useState(0);

  const direction = I18nManager.isRTL ? -1 : 1;

  const itemWidth =
    containerWidth > 0 ? (containerWidth - PADDING * 2) / options.length : 0;

  const onLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  };

  useEffect(() => {
    if (!containerWidth) return;

    const index = options.findIndex(opt => opt.value === value);

    if (index !== -1) {
      translateX.setValue(direction * index * itemWidth);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerWidth]);

  useEffect(() => {
    if (!containerWidth) return;

    const index = options.findIndex(opt => opt.value === value);
    if (index === -1) return;

    Animated.spring(translateX, {
      toValue: direction * index * itemWidth,
      useNativeDriver: true,
      friction: 8,
      tension: 80,
    }).start();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, itemWidth, containerWidth]);

  return (
    <View style={styles.container} onLayout={onLayout}>
      {containerWidth > 0 && (
        <Animated.View
          style={[
            styles.activeIndicator,
            {
              width: itemWidth,
              transform: [{ translateX }],
            },
          ]}
        />
      )}

      {options.map(option => {
        const isActive = value === option.value;

        return (
          <TouchableOpacity
            key={option.value}
            style={styles.item}
            activeOpacity={0.8}
            onPress={() => onChange(option.value)}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.text,
                isActive ? styles.activeText : styles.inactiveText,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.palette.primaryLight,
    borderRadius: 50,
    padding: PADDING,
    overflow: 'hidden',
    marginBottom: 20,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    zIndex: 2,
  },
  text: {
    fontSize: 14,
  },
  activeText: {
    color: colors.palette.white,
    fontFamily: fonts.Urbanist.Bold,
  },
  inactiveText: {
    color: colors.palette.grayMedium,
    fontFamily: fonts.Urbanist.Medium,
  },
  activeIndicator: {
    position: 'absolute',
    top: PADDING,
    bottom: PADDING,
    left: PADDING,
    backgroundColor: colors.palette.primary,
    borderRadius: 50,
  },
});

export default SegmentedToggle;
