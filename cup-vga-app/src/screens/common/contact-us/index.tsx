import { FC, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ScreenNavigationProps } from '../../../types';
import CommonHeader from '../../../components/common-header';
import { useContactUs } from '../../../features/contact-us/contact-us.hooks';
import { ContactItem, ContactType } from '../../../features/contact-us/contact-us.types';

const TYPE_CONFIG: Record<
  ContactType,
  { bg: string; fg: string; prefix: (v: string) => string }
> = {
  email: {
    bg: '#EBF5FF',
    fg: '#1D6FAE',
    prefix: v => `mailto:${v}`,
  },
  phone: {
    bg: '#F0FFF4',
    fg: '#1A7A3C',
    prefix: v => `tel:${v}`,
  },
  whatsapp: {
    bg: '#F0FFF4',
    fg: '#128C7E',
    prefix: v => `https://wa.me/${v.replace(/\D/g, '')}`,
  },
};

const TYPE_EMOJI: Record<ContactType, string> = {
  email: '✉️',
  phone: '📞',
  whatsapp: '💬',
};

const ContactUsScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { data, isLoading } = useContactUs();

  const handlePress = useCallback((item: ContactItem) => {
    const config = TYPE_CONFIG[item.type];
    const url = config.prefix(item.value);
    Linking.openURL(url).catch(() => {});
  }, []);

  const items = data?.items ?? [];

  return (
    <View style={styles.container}>
      <CommonHeader
        label={t('contactUs.title')}
        onPress={() => navigation.goBack()}
      />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.palette.primary} />
        </View>
      ) : items.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>{t('contactUs.noContacts')}</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 24 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {items.map(item => {
            const config = TYPE_CONFIG[item.type] ?? TYPE_CONFIG.email;
            const emoji = TYPE_EMOJI[item.type] ?? '📋';
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.75}
                onPress={() => handlePress(item)}
                style={styles.card}
              >
                <View style={[styles.iconBadge, { backgroundColor: config.bg }]}>
                  <Text style={styles.iconEmoji}>{emoji}</Text>
                </View>
                <View style={styles.textBlock}>
                  <Text style={styles.label}>{item.label}</Text>
                  <Text style={[styles.value, { color: config.fg }]}>
                    {item.value}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};

export default ContactUsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 15,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
    textAlign: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.palette.white,
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconEmoji: {
    fontSize: 22,
  },
  textBlock: {
    flex: 1,
    gap: 3,
  },
  label: {
    fontSize: 13,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
  },
  value: {
    fontSize: 15,
    ...getFontStyle('SemiBold'),
  },
});
