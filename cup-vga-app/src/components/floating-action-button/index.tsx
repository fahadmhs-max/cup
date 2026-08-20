import { FC, ReactNode } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { ICONS } from '../../constants';

interface FloatingActionButtonProps {
  onPress: () => void;
  icon?: ReactNode;
  size?: number;
  bottomOffset?: number;
  rightOffset?: number;
  backgroundColor?: string;
  style?: StyleProp<ViewStyle>;
}

const FloatingActionButton: FC<FloatingActionButtonProps> = ({
  onPress,
  icon,
  size = 56,
  bottomOffset = 20,
  rightOffset = 20,
  style,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.fab,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          bottom: bottomOffset,
          right: rightOffset,
        },
        style,
      ]}
    >
      {icon ?? <ICONS.FloatingPlusIcon />}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
});

export default FloatingActionButton;
