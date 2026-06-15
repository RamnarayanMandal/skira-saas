import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getSMSTemplates,
  createSMSTemplate,
  updateSMSTemplate,
  deleteSMSTemplate,
  getSMSTemplateStats,
  sendTemplateMessage,
  type UpdateSMSTemplate,
} from '@/services/smsTemplateService';

// Query keys
export const smsTemplateKeys = {
  all: ['sms-templates'] as const,
  lists: () => [...smsTemplateKeys.all, 'list'] as const,
  list: (page: number, limit: number) => [...smsTemplateKeys.lists(), { page, limit }] as const,
  details: () => [...smsTemplateKeys.all, 'detail'] as const,
  detail: (id: string) => [...smsTemplateKeys.details(), id] as const,
  stats: (id: string) => [...smsTemplateKeys.detail(id), 'stats'] as const,
};

// Hook for fetching SMS templates with pagination
export const useSmsTemplates = (page: number = 1, limit: number = 10) => {
  return useQuery({
    queryKey: smsTemplateKeys.list(page, limit),
    queryFn: () => getSMSTemplates(page, limit),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
  });
};

// Hook for fetching a single SMS template
export const useSmsTemplate = (id: string) => {
  return useQuery({
    queryKey: smsTemplateKeys.detail(id),
    queryFn: () =>
      getSMSTemplates().then(response => response.data.find(template => template.id === id)),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

// Hook for fetching SMS template stats
export const useSmsTemplateStats = (id: string) => {
  return useQuery({
    queryKey: smsTemplateKeys.stats(id),
    queryFn: () => getSMSTemplateStats(id),
    enabled: !!id,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000,
  });
};

// Hook for creating SMS template
export const useCreateSmsTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createSMSTemplate,
    onSuccess: () => {
      // Invalidate and refetch SMS templates list
      queryClient.invalidateQueries({ queryKey: smsTemplateKeys.lists() });
    },
  });
};

// Hook for updating SMS template
export const useUpdateSmsTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdateSMSTemplate }) =>
      updateSMSTemplate(id, updates),
    onSuccess: (data, variables) => {
      // Update the specific template in cache
      queryClient.setQueryData(smsTemplateKeys.detail(variables.id), data);
      // Invalidate and refetch SMS templates list
      queryClient.invalidateQueries({ queryKey: smsTemplateKeys.lists() });
    },
  });
};

// Hook for deleting SMS template
export const useDeleteSmsTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSMSTemplate,
    onSuccess: (_, templateId) => {
      // Remove the template from cache
      queryClient.removeQueries({ queryKey: smsTemplateKeys.detail(templateId) });
      // Invalidate and refetch SMS templates list
      queryClient.invalidateQueries({ queryKey: smsTemplateKeys.lists() });
    },
  });
};

// Hook for sending SMS
export const useSendSms = () => {
  return useMutation({
    mutationFn: sendTemplateMessage,
  });
};

// Hook for prefetching SMS templates
export const usePrefetchSmsTemplates = () => {
  const queryClient = useQueryClient();

  return (page: number, limit: number) => {
    queryClient.prefetchQuery({
      queryKey: smsTemplateKeys.list(page, limit),
      queryFn: () => getSMSTemplates(page, limit),
      staleTime: 5 * 60 * 1000,
    });
  };
};
