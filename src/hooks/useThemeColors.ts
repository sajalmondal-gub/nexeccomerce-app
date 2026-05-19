import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { toggleTheme } from '../store/slices/themeSlice';
import Colors, { LightTheme } from '../theme/colors';

export const useThemeColors = () => {
  const dispatch = useDispatch();
  const mode = useSelector((state: RootState) => state.theme?.mode || 'dark');
  const isDark = mode === 'dark';

  const handleToggle = () => {
    dispatch(toggleTheme());
  };

  return {
    colors: isDark ? Colors : LightTheme,
    isDark,
    toggleTheme: handleToggle,
  };
};

export default useThemeColors;
