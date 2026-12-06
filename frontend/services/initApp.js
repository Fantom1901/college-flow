import useAppStore from '../src/store/useAppStore.js';
import useGroupStore from '../src/store/useGroupStore.js';
import { usersApi } from '../src/api/users.js';
import { groupsApi } from '../src/api/groups.js';

/**
 * initApp - Глобальный хук инициализации приложения.
 *
 * Единый сетевой поток для всех режимов запуска: реальные вызовы usersApi
 * и groupsApi. В режиме моков (VITE_USE_MOCKS) запросы перехватывает MSW на
 * уровне сети, поэтому бизнес-логике не нужны собственные dev-ветки.
 */
export const initApp = async () => {
  const { setUser, setServerStatus, setNeedsGroupInit } = useAppStore.getState();
  const { setGroup } = useGroupStore.getState();

  try {
    setServerStatus('loading');
    const userData = await usersApi.getMe();
    setUser(userData);

    const isCurator = userData?.role === 'curator';
    const groupId = userData.student_profile?.group_id || userData.curator_profile?.group_id;

    if (isCurator) {
      if (!groupId) {
        setNeedsGroupInit(true);
      } else {
        try {
          const groupData = await groupsApi.getMy();
          setGroup(groupData);
          setNeedsGroupInit(false);
        } catch (groupError) {
          if (groupError?.response?.status === 404) {
            setNeedsGroupInit(true);
          } else {
            throw groupError;
          }
        }
      }
    } else {
      setNeedsGroupInit(false);
      if (groupId) {
        try {
          const groupData = await groupsApi.getMy();
          setGroup(groupData);
        } catch (groupError) {
          console.error('[InitApp] Не удалось загрузить группу:', groupError);
        }
      }
    }
    setServerStatus('online');
  } catch (error) {
    console.error('[InitApp] Критическая ошибка:', error);
    setServerStatus('error');
  }
};