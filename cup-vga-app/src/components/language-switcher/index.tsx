import { FC } from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { LanguageLocale } from '../../i18n/types';
import { changeLanguage } from '../../i18n';

const LanguageSwitcher: FC = () => {
  const { i18n } = useTranslation();

  const handleSwitch = async () => {
    const newLang: LanguageLocale = i18n.language === 'en' ? 'ar' : 'en';
    await changeLanguage(newLang);
  };

  return (
    <TouchableOpacity onPress={handleSwitch} style={styles.btn}>
      <Text style={styles.txt}>
        🌐 {i18n.language === 'en' ? 'العربية' : 'English'}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: {
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    alignSelf: 'center',
    marginVertical: 10,
  },
  txt: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default LanguageSwitcher;
