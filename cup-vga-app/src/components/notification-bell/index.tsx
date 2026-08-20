import { FC } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { ICONS } from '../../constants';
import { colors } from '../../theme/colors';
import { getFontStyle } from '../../theme/fonts';
import { useUnreadNotificationsCount } from '../../features/notifications/notifications.hooks';

interface NotificationBellProps {
  onPress: () => void;
}

const NotificationBell: FC<NotificationBellProps> = ({ onPress }) => {
  const { data: unreadCount = 0 } = useUnreadNotificationsCount();

  return (
    <TouchableOpacity activeOpacity={0.75} onPress={onPress}>
      <ICONS.NotificationsIcon />
      {unreadCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    backgroundColor: colors.palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.palette.white,
  },
  badgeText: {
    fontSize: 9,
    lineHeight: 11,
    color: colors.palette.white,
    ...getFontStyle('Bold'),
  },
});

export default NotificationBell;
