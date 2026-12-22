import { http, HttpResponse, delay } from 'msw';
import { db } from './db.js';

/**
 * handlers - MSW-хендлеры, повторяющие контракты FastAPI (префикс /api/v1).
 * Все хендлеры задерживают ответ на 250мс, чтобы корректно тестировать
 * состояния загрузки (isPending / isLoading) в интерфейсе.
 */

const LATENCY = 250;

export const handlers = [
  // ── Пользователь ─────────────────────────────────────────────
  // usersApi.getMe -> GET /api/v1/users/me
  http.get('/api/v1/users/me', async () => {
    await delay(LATENCY);
    return HttpResponse.json(db.user);
  }),

  // ── Группа ───────────────────────────────────────────────────
  // groupsApi.getMy -> GET /api/v1/groups/my
  http.get('/api/v1/groups/my', async () => {
    await delay(LATENCY);

    // Сценарий "первого запуска" куратора: группа не привязана.
    if (!db.user.curator_profile?.group_id) {
      return HttpResponse.json(
        { detail: 'Группа не найдена. Создайте группу.' },
        { status: 404 }
      );
    }

    return HttpResponse.json(db.group);
  }),

  // groupsApi.initGroup -> POST /api/v1/groups/init
  http.post('/api/v1/groups/init', async ({ request }) => {
    await delay(LATENCY);
    const body = await request.json();

    db.group.id = db.group.id || 1;
    db.group.name = body.group_name;
    db.group.students = [];

    if (db.user.curator_profile) {
      db.user.curator_profile.group_id = db.group.id;
      db.user.curator_profile.full_name = body.full_name;
    }
    if (body.username) {
      db.user.username = body.username;
    }

    return HttpResponse.json({
      group_id: db.group.id,
      group_name: db.group.name
    });
  }),

  // ── Приглашения ──────────────────────────────────────────────
  // inviteApi.bulkCreate -> POST /api/v1/invite/bulk-create
  http.post('/api/v1/invite/bulk-create', async ({ request }) => {
    await delay(LATENCY);
    const { group_id, names = [] } = await request.json();

    const result = names.map((name, index) => ({
      full_name: name,
      link: `https://t.me/duty_master_bot?start=${group_id}-${index + 1}-${Math.random().toString(36).slice(2, 8)}`
    }));

    return HttpResponse.json(result);
  }),

  // inviteApi.createCuratorLink -> POST /api/v1/invite/create-curator-link
  http.post('/api/v1/invite/create-curator-link', async () => {
    await delay(LATENCY);
    return HttpResponse.json({
      link: `https://t.me/duty_master_bot?start=${Math.random().toString(36).slice(2, 10)}`
    });
  }),

  // ── Обмен дежурствами ────────────────────────────────────────
  // exchangeApi.getRequests -> GET /api/v1/exchange/
  http.get('/api/v1/exchange/', async () => {
    await delay(LATENCY);
    return HttpResponse.json(db.exchangeRequests);
  }),

  // exchangeApi.updateStatus -> PATCH /api/v1/exchange/:id/status
  http.patch('/api/v1/exchange/:id/status', async ({ params, request }) => {
    await delay(LATENCY);
    const exchangeId = Number(params.id);
    const { status } = await request.json();

    let moved = null;

    const pullFrom = (list) =>
      list.filter((item) => {
        if (item.id === exchangeId) {
          moved = { ...item, status };
          return false;
        }
        return true;
      });

    db.exchangeRequests.incoming = pullFrom(db.exchangeRequests.incoming);
    db.exchangeRequests.outgoing = pullFrom(db.exchangeRequests.outgoing);

    if (moved) {
      db.exchangeRequests.history.unshift(moved);
      return HttpResponse.json(moved);
    }

    return HttpResponse.json(
      { detail: 'Заявка не найдена.' },
      { status: 404 }
    );
  }),

  // ── Настройки дежурств ───────────────────────────────────────
  // dutyApi.getSettings -> GET /api/v1/duty/settings/:groupId
  http.get('/api/v1/duty/settings/:groupId', async () => {
    await delay(LATENCY);
    return HttpResponse.json(db.dutySettings);
  }),

  // dutyApi.updateSettings -> PATCH /api/v1/duty/settings/:groupId
  http.patch('/api/v1/duty/settings/:groupId', async ({ request }) => {
    await delay(LATENCY);
    const patch = await request.json();

    db.dutySettings = { ...db.dutySettings, ...patch };
    if (db.group) {
      db.group.settings = { ...db.group.settings, ...patch };
    }

    return HttpResponse.json(db.dutySettings);
  }),

  // dutyApi.getWeekly -> GET /api/v1/duty/weekly/:groupId
  http.get('/api/v1/duty/weekly/:groupId', async () => {
    await delay(LATENCY);
    return HttpResponse.json(db.group.weekly_duty || []);
  }),
];
