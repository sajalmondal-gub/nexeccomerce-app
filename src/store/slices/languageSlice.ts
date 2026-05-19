import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface LanguageState {
  locale: 'en' | 'bn';
}

const initialState: LanguageState = {
  locale: 'en', // Default language
};

const languageSlice = createSlice({
  name: 'language',
  initialState,
  reducers: {
    setLanguage(state, action: PayloadAction<'en' | 'bn'>) {
      state.locale = action.payload;
    },
    toggleLanguage(state) {
      state.locale = state.locale === 'en' ? 'bn' : 'en';
    }
  },
});

export const { setLanguage, toggleLanguage } = languageSlice.actions;
export default languageSlice.reducer;
