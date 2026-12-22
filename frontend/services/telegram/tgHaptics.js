import { hapticFeedback } from '@tma.js/sdk';

class TelegramHapticsService {
  notification(type = 'warning') {
    try {
      // Проверяем поддержку хаптиков версией ТГ
      if (!hapticFeedback.isSupported()) return;

      hapticFeedback.notificationOccurred(type);
    } catch (e) {
      console.error('[TG-Haptics] Ошибка вызова notification:', e);
    }
  }

  selection() {
    try {
      if (!hapticFeedback.isSupported()) return;

      // Оставляем проверенную подмену на чёткий лёгкий клик вместо вялого selectionChanged
      hapticFeedback.impactOccurred('light');
    } catch (e) {
      console.error('[TG-Haptics] Ошибка вызова selection (light impact):', e);
    }
  }

  impact(style = 'medium') {
    try {
      if (!hapticFeedback.isSupported()) return;

      hapticFeedback.impactOccurred(style);
    } catch (e) {
      console.error('[TG-Haptics] Ошибка вызова impact:', e);
    }
  }
}

export const tgHaptics = new TelegramHapticsService();