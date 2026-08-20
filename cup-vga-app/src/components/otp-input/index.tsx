import { FC, useRef, useState, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Animated,
  Easing,
  I18nManager,
} from 'react-native';
import { colors } from '../../theme/colors';
import { getFontStyle } from '../../theme/fonts';

interface OTPInputProps {
  value: string;
  length?: number;
  onChange: (val: string) => void;
}

const OTPInput: FC<OTPInputProps> = ({ value, onChange, length = 6 }) => {
  const inputs = useRef<(TextInput | null)[]>([]);

  const [focusedIndex, setFocusedIndex] = useState<number>(0);

  const anim = useRef(
    Array.from({ length }, () => new Animated.Value(1)),
  ).current;

  const otpArray = Array.from({ length }, (_, i) => value?.[i] || '');

  useEffect(() => {
    const next = Math.min(value.length, length - 1);
    inputs.current[next]?.focus();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animate = (index: number, active: boolean): void => {
    Animated.timing(anim[index], {
      toValue: active ? 1.12 : 1,
      duration: 160,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  const handleChange = (text: string, index: number): void => {
    const clean = text.replace(/[^0-9]/g, '');
    let nextValue = otpArray.slice();

    if (clean.length > 1) {
      const pasted = clean.slice(0, length).split('');
      nextValue = Array.from({ length }, (_, i) => pasted[i] || '');
      onChange(nextValue.join(''));

      const nextIndex = Math.min(pasted.length, length - 1);
      setFocusedIndex(nextIndex);
      inputs.current[nextIndex]?.focus();
      return;
    }

    nextValue[index] = clean;
    const updated = nextValue.join('');
    onChange(updated);

    if (clean) {
      if (index < length - 1) {
        inputs.current[index + 1]?.focus();
      } else {
        inputs.current[index]?.blur();
      }
    }
  };

  const handleBackspace = (
    e: { nativeEvent: { key: string } },
    index: number,
  ): void => {
    if (e.nativeEvent.key !== 'Backspace') return;

    const nextValue = otpArray.slice();

    if (!nextValue[index] && index > 0) {
      inputs.current[index - 1]?.focus();
      return;
    }

    nextValue[index] = '';
    onChange(nextValue.join(''));
  };

  const getBorderColor = (index: number): string => {
    const isFilled = otpArray[index] !== '' && otpArray[index] != null;
    const isFocused = focusedIndex === index;

    if (isFocused || isFilled) return colors.palette.primary;

    return '#D1D5DB';
  };

  return (
    <View style={styles.container}>
      {otpArray.map((_, index) => (
        <Animated.View
          key={index}
          style={[
            styles.box,
            {
              borderBottomColor: getBorderColor(index),
              transform: [{ scale: anim[index] }],
            },
          ]}
        >
          <TextInput
            ref={ref => {
              inputs.current[index] = ref;
            }}
            style={styles.input}
            value={otpArray[index]}
            onChangeText={text => handleChange(text, index)}
            onKeyPress={e => handleBackspace(e, index)}
            onFocus={() => {
              setFocusedIndex(index);
              animate(index, true);
            }}
            onBlur={() => animate(index, false)}
            keyboardType="number-pad"
            maxLength={1}
            textAlign="center"
            caretHidden={false}
            selectionColor={colors.palette.primary}
          />
        </Animated.View>
      ))}
    </View>
  );
};

export default OTPInput;

const styles = StyleSheet.create({
  container: {
    flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
    justifyContent: 'space-between',
    marginVertical: 30,
  },
  box: {
    width: 48,
    height: 58,
    justifyContent: 'flex-end',
    alignItems: 'center',
    borderBottomWidth: 2,
  },
  input: {
    fontSize: 22,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
    width: '100%',
    paddingBottom: 8,
    writingDirection: 'ltr',
  },
});
