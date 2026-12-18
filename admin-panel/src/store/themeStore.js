import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const applyLightTheme = () => {
  if (typeof document === 'undefined') {
    return;
  }
  document.documentElement.setAttribute('data-theme', 'light');
  document.documentElement.classList.remove('dark');
};

const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'light',
      activeTheme: 'light',

      setTheme: () => {
        applyLightTheme();
        set({
          theme: 'light',
          activeTheme: 'light',
        });
      },

      initTheme: () => {
        applyLightTheme();
        set({
          theme: 'light',
          activeTheme: 'light',
        });
      },

      syncSystemTheme: () => {
        applyLightTheme();
        set({
          theme: 'light',
          activeTheme: 'light',
        });
      },
    }),
    {
      name: 'biosync-admin-theme',
    }
  )
);

export default useThemeStore;
