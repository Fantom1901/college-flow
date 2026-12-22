import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import useAppStore from '../../store/useAppStore.js';
import useGroupStore from '../../store/useGroupStore.js';
import { dutyApi } from '../../api/duty.js';

import GroupSettingsForm from '../../components/features/settings/GroupSettingsForm.jsx';
import PersonalSettings from '../../components/features/settings/PersonalSettings.jsx';

function LeaderSettingsView() {
  const user = useAppStore((state) => state.user);
  const group = useGroupStore((state) => state.group);
  const queryClient = useQueryClient();

  const groupId = user?.student_profile?.group_id || user?.group_id;
  const displaySettings = group?.settings || group;

  // React Query мутация обновления настроек группы
  const mutation = useMutation({
    mutationFn: (data) => dutyApi.updateSettings(groupId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['duty-settings', groupId] });
    },
  });

  // Единый безопасный метод сохранения для формы
  const handleSaveSettings = (newSettings) => {
    mutation.mutate(newSettings);
  };

  return (
    <div className="w-full flex-1 flex flex-col min-h-0 px-2 gap-4">
      {/* Форма редактирования настроек группы */}
      <GroupSettingsForm
        initialSettings={displaySettings}
        onSave={handleSaveSettings}
        isPending={mutation.isPending}
      />

      {/* Личные настройки */}
      <PersonalSettings />
    </div>
  );
}

export default LeaderSettingsView;