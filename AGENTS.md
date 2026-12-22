# AGENTS.md — правила разработки College-Flow

Каноническая инструкция для ИИ-агентов (Cline, Cursor, Claude Code). Следуй ей буквально.

## 1. Обзор проекта и стек

`college-flow` — Telegram Mini App для управления дежурствами в студенческих группах (расписание, обмен дежурствами, рейтинг, приглашения). Монорепозиторий: `frontend/` + `backend/`.

- **Frontend** (`frontend/`): React 19, Vite 7, Tailwind CSS v4, Zustand, TanStack Query v5, `@tma.js/sdk` v3, `react-router-dom` v7, `framer-motion`, MSW v3 (только dev-моки).
- **Backend** (`backend/`): FastAPI + Uvicorn, SQLAlchemy 2 async (asyncpg/aiosqlite), Alembic, aiogram (бот), loguru, APScheduler.
- **API-префикс:** `/api/v1` (см. `backend/app/api/v1/api.py`).
- **Деплой:** Docker (`frontend/Dockerfile`, `backend/Dockerfile`), продакшн-хост `https://dezhur-app.ru`.

## 2. Команды запуска и сборки

Все команды фронтенда выполняются из `frontend/`:

```bash
npm install            # установка зависимостей
npm run dev:mock       # DEV с моками (VITE_USE_MOCKS=true) — основной режим разработки
npm run dev            # DEV против реального API через vite proxy (см. VITE_API_PROXY_TARGET)
npm run build          # production-сборка (MSW и моки вырезаются)
npm run lint           # ESLint — ОБЯЗАТЕЛЬНО перед завершением задач
npm run preview        # локальный просмотр собранного билда
```

Бэкенд (`backend/`), `PYTHONPATH=/app`:
```bash
pip install -r requirements.txt
alembic upgrade head                                       # применить миграции
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000   # API
python -m bot.main                                         # Telegram-бот (отдельный процесс)
```

- **`npm run dev:mock`** — когда фронтенд-фичи не требуют бэкенда: запросы перехватывает MSW.
- **`npm run dev`** — когда нужен реальный бэкенд: Vite проксирует `/api` на `VITE_API_PROXY_TARGET`.
- Локальный запуск бэкенда для разработки требует `DEV_MODE=true` в окружении (см. §3).

## 3. Dev-среда и моки — СТРОГИЕ ПРАВИЛА

- **НИКОГДА** не добавляй флаги (`IS_DEV`, `USE_MOCKS`) и проверки окружения (`import.meta.env.DEV`, `VITE_USE_MOCKS`) внутрь бизнес-логики: `frontend/src/views/*`, `frontend/src/layouts/*`, `frontend/src/store/*`, `frontend/services/initApp.js`. Единый сетевой слой должен работать одинаково в любом режиме.
- **Эмуляция Telegram** изолирована в `frontend/src/mockEnv.js` (`mockTelegramEnv` из `@tma.js/sdk`, только `import.meta.env.DEV` + `!isTMA()`). Нативные вызовы — только через `frontend/services/telegram/*` (`tgAlerts`, `tgBiometrics`, `tgHaptics`).
- **Моки API** живут исключительно в `frontend/src/mocks/`:
  - `db.js` — in-memory хранилище (единственный источник мок-данных);
  - `handlers.js` — MSW-хендлеры (`http.get/post/patch`, `delay(250)`);
  - `browser.js` — `setupWorker(...handlers)` (динамически импортируется в `frontend/src/main.jsx`).
- **Правило синхронизации:** при добавлении/изменении метода в `frontend/src/api/*.js` ОБЯЗАТЕЛЬНО добавить/обновить соответствующий хендлер в `frontend/src/mocks/handlers.js` (путь `/api/v1/...`, тот же HTTP-метод и форма ответа). Без этого `npm run dev:mock` сломается.
- **Авторизация dev на бэкенде:** `DEV_MODE=true` в `backend/app/core/config.py` → `backend/app/core/security.py` принимает числовой `tg_id` и моковый `hash=test-hash`. **Запрещено** хардкодить тестовые логины/ID в `backend/app/api/v1/dependencies.py` (старый костыль `nixa_dev_mode` удалён — не возвращай его).
- Мок-данные и `msw` НЕ должны попадать в production-бандл: не добавляй статические (`import`) ссылки на `src/mocks/*` вне условного динамического импорта в `main.jsx`.

## 4. Сетевой слой

- Все HTTP-запросы с фронтенда идут **только** через настроенный инстанс `api` из `frontend/src/api/client.js` (он крепит заголовок `X-TG-Data` через `retrieveRawInitData()`).
- **Запрещено** использовать сырой `axios` / `fetch` напрямую в компонентах и в модулях `src/api/*` — только `import api from './client.js'`.
- Эндпоинты декларируются в `frontend/src/api/*.js` (`users`, `groups`, `duty`, `exchange`, `invite`). Пути — относительно `baseURL: '/api'` (например `api.get('v1/users/me')`).
- Единый app-стейт: `useAppStore` (сессия/роль), `useGroupStore` (группа, расписание, настройки, рейтинг). Серверные данные — через TanStack Query (`useExchangeData` и т.п.), не дублируй их в Zustand.

## 5. Конвенции Git и качества кода

- **Conventional Commits**, скоуп обязателен: `feat(frontend): ...`, `fix(backend): ...`, `refactor(mocks): ...`, `chore(git): ...`, `docs(agents): ...`. Атомарные коммиты, сообщения на английском.
- Перед завершением задач на фронтенде **обязательно**: `npm run build` (должен проходить) и `npm run lint`.
- Для бэкенд-изменений — минимум `python -m py_compile <файл>`.
- Не коммить `.env.local` / `.env.*.local` и артефакты (`dist/`); шаблоны — `frontend/.env.example`.
- **Не редактируй** без явной причины: `frontend/public/mockServiceWorker.js` (генерируется `npx msw init public/ --save`), `frontend/package-lock.json`, `backend/migrations/versions/*`.


## 6. Структура репозитория (быстрая навигация)

```
frontend/
  src/api/         # client.js (axios-инстанс) + <domain>.js
  src/mocks/       # db.js, handlers.js, browser.js (MSW)
  src/mockEnv.js   # эмуляция Telegram SDK для dev
  src/store/       # Zustand: useAppStore, useGroupStore, useExchange
  src/views/       # экраны по ролям (admin/curator/leader/student/common)
  src/layouts/     # RoleRouter, GroupInitLayout, *Layout
  src/components/  # ui/ (дизайн-система), features/, guards/, status/
  services/        # initApp.js, telegram/ (нативные обёртки)
backend/
  app/api/v1/      # роутеры, dependencies.py (RoleChecker)
  app/core/        # config.py (DEV_MODE), security.py (verify_telegram_data)
  app/models/ app/schemas/ app/services/
  bot/ migrations/ seed.py
```

## 7. Definition of Done

1. Фича/фикс реализованы без dev-флагов в UI, сторах и лейаутах.
2. Новые/изменённые эндпоинты зеркалированы в `frontend/src/mocks/handlers.js`.
3. `npm run build` и `npm run lint` проходят (бэкенд компилируется).
4. Изменения закоммичены атомарно по Conventional Commits.

