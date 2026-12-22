import { create } from 'zustand';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { exchangeApi } from '../api/exchange.js';

/**
 * useExchangeStore - Локальный UI-стейт для сохранения активной вкладки обменов.
 */
export const useExchangeStore = create((set) => ({
  activeTab: 'incoming', // Допустимые вкладки: 'incoming' | 'outgoing' | 'history'
  setActiveTab: (tab) => set({ activeTab: tab }),
}));

/**
 * useExchangeData - Хук React Query для получения списков обмена дежурствами.
 */
export const useExchangeData = () => {
  return useQuery({
    queryKey: ['exchangeRequests'],
    queryFn: () => exchangeApi.getRequests(),
    select: (data) => ({
      incoming: data?.incoming || [],
      outgoing: data?.outgoing || [],
      history: data?.history || [],
    }),
    staleTime: 1000 * 30,
  });
};

/**
 * useUpdateExchangeStatus - Мутация обработки заявок (аппрув / отмена / режект).
 */
export const useUpdateExchangeStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ exchangeId, status }) => {
      return exchangeApi.updateStatus(exchangeId, status);
    },
    onSuccess: () => {
      // Сбрасываем кэш и тянем свежие данные с сервера (или из MSW в мок-режиме)
      queryClient.invalidateQueries({ queryKey: ['exchangeRequests'] });
    },
  });
};