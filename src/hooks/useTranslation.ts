import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { translations, TranslationKey } from '../config/translations';

export const useTranslation = () => {
  const locale = useSelector((state: RootState) => state.language.locale);
  
  const t = (key: TranslationKey): string => {
    return translations[locale]?.[key] || key;
  };

  return { t, locale };
};
