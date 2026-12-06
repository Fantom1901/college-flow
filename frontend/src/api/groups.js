import api from './client.js';

export const groupsApi = {
  /**
   * Получение группы текущего пользователя (куратор/студент).
   * Бросает 404, если группа не привязана (используется онбордингом).
   */
  getMy: () => api.get('v1/groups/my').then(res => res.data),

  /**
   * Инициализация группы куратором
   * @param {Object} data - Полностью сформированный объект GroupInitRequest
   */
  initGroup: async (data) => {
    // Отправляем строго то, что пришло из формы/layout, через настроенный инстанс api
    // (к запросу автоматически цепляется заголовок X-TG-Data).
    const response = await api.post('v1/groups/init', data);
    return response.data;
  },
};