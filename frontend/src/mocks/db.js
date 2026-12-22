/**
 * db - In-memory хранилище мок-данных для MSW.
 *
 * Данные специально приведены к той форме, которую ожидают вьюхи приложения:
 * - group.weekly_duty[] -> элементы с полем `students` (массив { full_name }) для HomeViews;
 * - group.leaderboard[] -> плоский список { id, full_name, points } для Leaderboard;
 * - group.settings      -> { mechanism, work_days, person_per_day } для settings-вьюх;
 * - group.students[]    -> { id, full_name, user_id, user } для GroupHeader и т.п.
 *
 * Флаг MOCK_FORCE_INIT имитирует "первый запуск" куратора: группа не привязана (group_id = null).
 */

export const MOCK_FORCE_INIT = import.meta.env.VITE_MOCK_FORCE_INIT === 'true';

const buildWeeklyDuty = () => [
  {
    id: 1,
    date: '2026-05-30',
    status: 'done',
    students: [
      { id: 10, full_name: 'Ветров Тимофей' },
      { id: 13, full_name: 'Анастасия Кузнецова' }
    ]
  },
  {
    id: 2,
    date: '2026-05-31',
    status: 'pending',
    students: [
      { id: 11, full_name: 'Тюменцева Диана' },
      { id: 14, full_name: 'Данила Козлов' }
    ]
  },
  {
    id: 3,
    date: '2026-06-01',
    status: 'pending',
    students: [
      { id: 12, full_name: 'Боровской Данил' },
      { id: 15, full_name: 'Елизавета Попова' }
    ]
  }
];

export const db = {
  user: {
    id: 1337,
    tg_id: 123456789,
    username: 'fantom',
    role: 'curator',
    student_profile: null,
    curator_profile: {
      id: 5,
      full_name: 'Петрова Анна Николаевна',
      group_id: MOCK_FORCE_INIT ? null : 1
    }
  },

  group: {
    id: 1,
    name: 'ИСП-24-01',
    students: [
      { id: 10, full_name: 'Ветров Тимофей', user_id: 1337, user: { id: 1337, username: 'nixaDev', tg_id: 987654321, role: 'student' } },
      { id: 11, full_name: 'Тюменцева Диана', user_id: 1338, user: { id: 1338, username: 'diana_t', tg_id: 876543210, role: 'student' } },
      { id: 12, full_name: 'Боровской Данил', user_id: 1339, user: { id: 1339, username: 'borovskoy', tg_id: 765432109, role: 'student' } },
      { id: 13, full_name: 'Анастасия Кузнецова', user_id: 1340, user: null },
      { id: 14, full_name: 'Данила Козлов', user_id: 1341, user: null },
      { id: 15, full_name: 'Елизавета Попова', user_id: 1342, user: null }
    ],
    weekly_duty: buildWeeklyDuty(),
    leaderboard: [
      { id: 1, full_name: 'Ветров Тимофей', points: 150 },
      { id: 2, full_name: 'Тюменцева Диана', points: 125 },
      { id: 3, full_name: 'Боровской Данил', points: 90 },
      { id: 4, full_name: 'Анастасия Кузнецова', points: 75 },
      { id: 5, full_name: 'Данила Козлов', points: 40 },
      { id: 6, full_name: 'Елизавета Попова', points: 15 }
    ],
    settings: {
      mechanism: 'alphabetical',
      work_days: [1, 3, 5],
      excluded_dates: [],
      person_per_day: 2,
      group_id: 1
    }
  },

  dutySettings: {
    mechanism: 'alphabetical',
    work_days: [1, 3, 5],
    excluded_dates: [],
    person_per_day: 2,
    group_id: 1
  },

  exchangeRequests: {
    incoming: [
      {
        id: 101,
        initiator_id: 12,
        initiator_duty_id: 5,
        suggested_id: 10,
        suggested_duty_id: 1,
        status: 'pending',
        created_at: '2026-05-30T12:00:00Z',
        initiator: { id: 12, full_name: 'Боровской Данил', user_id: 1339 },
        suggested: { id: 10, full_name: 'Ветров Тимофей', user_id: 1337 },
        initiator_duty: { id: 5, group_id: 1, student_id: 12, date: '2026-06-01', status: 'pending', student: { id: 12, full_name: 'Боровской Данил' } },
        suggested_duty: { id: 1, group_id: 1, student_id: 10, date: '2026-05-30', status: 'done', student: { id: 10, full_name: 'Ветров Тимофей' } }
      }
    ],
    outgoing: [
      {
        id: 102,
        initiator_id: 10,
        initiator_duty_id: 1,
        suggested_id: 11,
        suggested_duty_id: 3,
        status: 'pending',
        created_at: '2026-05-30T12:05:00Z',
        initiator: { id: 10, full_name: 'Ветров Тимофей', user_id: 1337 },
        suggested: { id: 11, full_name: 'Тюменцева Диана', user_id: 1338 },
        initiator_duty: { id: 1, group_id: 1, student_id: 10, date: '2026-05-30', status: 'done', student: { id: 10, full_name: 'Ветров Тимофей' } },
        suggested_duty: { id: 3, group_id: 1, student_id: 11, date: '2026-05-31', status: 'pending', student: { id: 11, full_name: 'Тюменцева Диана' } }
      }
    ],
    history: [
      {
        id: 103,
        initiator_id: 13,
        initiator_duty_id: 2,
        suggested_id: 10,
        suggested_duty_id: 1,
        status: 'accepted',
        created_at: '2026-05-28T10:00:00Z',
        initiator: { id: 13, full_name: 'Анастасия Кузнецова', user_id: 1340 },
        suggested: { id: 10, full_name: 'Ветров Тимофей', user_id: 1337 },
        initiator_duty: { id: 2, group_id: 1, student_id: 13, date: '2026-05-30', status: 'done', student: { id: 13, full_name: 'Анастасия Кузнецова' } },
        suggested_duty: { id: 1, group_id: 1, student_id: 10, date: '2026-05-30', status: 'done', student: { id: 10, full_name: 'Ветров Тимофей' } }
      }
    ]
  }
};
