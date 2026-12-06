import { setupWorker } from 'msw/browser';
import { handlers } from './handlers.js';

/**
 * browser worker - точка интеграции MSW с браузером.
 * Импортируется ДИНАМИЧЕСКИ (см. enableMocking в main.jsx) только при
 * VITE_USE_MOCKS === 'true', поэтому msw не попадает в production-бандл.
 */
export const worker = setupWorker(...handlers);
