import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { definePreset } from '@primeuix/themes';

import { routes } from './app.routes';
import { provideZard } from '@/shared/core/provider/providezard';

// Âmbar AmberLink
const portfolioTheme = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#fff6ec',
      100: '#ffe8cc',
      200: '#ffd199',
      300: '#ffb866',
      400: '#ff9f33',
      500: '#f58a07',
      600: '#d96f00',
      700: '#a85200',
      800: '#7a3a00',
      900: '#4a2300',
      950: '#2e1600',
    },
    colorScheme: {
      light: {
        // Neutros sobre branco no lugar do slate padrão do Aura
        surface: {
          0: '#ffffff',
          50: '#fafaf9',
          100: '#f5f5f4',
          200: '#e6e3df',
          300: '#d9d6d2',
          400: '#a8a39d',
          500: '#7d776f',
          600: '#5e5953',
          700: '#474340',
          800: '#2f2c29',
          900: '#211d19',
          950: '#17130f',
        },
        // Texto em tinta escura: branco sobre âmbar 500 não passa contraste AA
        primary: {
          color: '{primary.500}',
          contrastColor: '#17130f',
          hoverColor: '{primary.400}',
          activeColor: '{primary.600}',
        },
      },
    },
  },
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
      withViewTransitions({ skipInitialTransition: true }),
    ),
    providePrimeNG({
      theme: {
        preset: portfolioTheme,
        options: {
          darkModeSelector: false,
          cssLayer: { name: 'primeng', order: 'theme, base, primeng, components, utilities' },
        },
      },
    }),
    provideZard(),
  ],
};
