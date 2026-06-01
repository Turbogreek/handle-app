import { I18n } from 'i18n-js';
import * as Localization from 'expo-localization';
import da from '../locales/da.json';
import en from '../locales/en.json';

const i18n = new I18n({
  da,
  en,
});

i18n.locale = Localization.getLocales()[0]?.languageCode || 'da';
i18n.enableFallback = true;
i18n.defaultLocale = 'da';

export const t = (key: string, config?: Record<string, unknown>) => i18n.t(key, config);
export default i18n;
