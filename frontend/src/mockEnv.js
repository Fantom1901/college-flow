import { isTMA, mockTelegramEnv } from '@tma.js/sdk';

/**
 * mockEnv - Имитация окружения Telegram Mini Apps для локальной разработки.
 *
 * Запускается ТОЛЬКО:
 *   1) в dev-сборке (import.meta.env.DEV === true);
 *   2) вне настоящего клиента Telegram (isTMA() === false).
 *
 * Благодаря этому любые вызовы @tma.js/sdk (init(), retrieveRawInitData(),
 * viewport и т.д.) безопасно работают в обычном браузере, как в Telegram.
 *
 * @see https://docs.telegram-mini-apps.com/packages/tma-js-sdk
 */
if (import.meta.env.DEV) {
  if (!isTMA()) {
    // Формируем сырой tgWebAppData в формате query-строки.
    // Поле hash намеренно заглушечное — бэкенд принимает его только в DEV_MODE.
    const initDataParams = new URLSearchParams({
      user: JSON.stringify({
        id: 123456789,
        first_name: 'Петрова',
        last_name: 'Анна Николаевна',
        username: 'fantom',
        language_code: 'ru',
        is_premium: true,
        allows_write_to_pm: true,
      }),
      auth_date: String(Math.floor(Date.now() / 1000)),
      hash: 'test-hash',
    });

    mockTelegramEnv({
      launchParams: {
        tgWebAppData: initDataParams,
        tgWebAppThemeParams: {
          bg_color: '#1a1a1a',
          text_color: '#ffffff',
          hint_color: '#aaaaaa',
          link_color: '#8774e1',
          button_color: '#8774e1',
          button_text_color: '#ffffff',
          secondary_bg_color: '#232323',
        },
        tgWebAppPlatform: 'tdesktop',
        tgWebAppVersion: '8.0',
      },
    });

    console.info('[mockEnv] DEV: окружение Telegram замокано (isTMA() === false).');
  }
}
