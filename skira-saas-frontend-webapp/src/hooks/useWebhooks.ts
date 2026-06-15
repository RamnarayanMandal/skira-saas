import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  webhookService,
  type CreateWebhookData,
  type UpdateWebhookData,
} from '@/services/webhookService';

// Query keys
export const webhookKeys = {
  all: ['webhooks'] as const,
  lists: () => [...webhookKeys.all, 'list'] as const,
  list: (page: number, limit: number) => [...webhookKeys.lists(), { page, limit }] as const,
  details: () => [...webhookKeys.all, 'detail'] as const,
  detail: (id: string) => [...webhookKeys.details(), id] as const,
  events: () => [...webhookKeys.all, 'events'] as const,
};

// Hook for fetching webhooks with pagination
export const useWebhooks = (page: number = 1, limit: number = 10) => {
  return useQuery({
    queryKey: webhookKeys.list(page, limit),
    queryFn: () => webhookService.getWebhooks({ page, limit }),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook for fetching a single webhook
export const useWebhook = (id: string) => {
  return useQuery({
    queryKey: webhookKeys.detail(id),
    queryFn: () => webhookService.getWebhook(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Hook for fetching available events
export const useAvailableEvents = () => {
  return useQuery({
    queryKey: webhookKeys.events(),
    queryFn: () => webhookService.getAvailableEvents(),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
};

// Hook for creating webhook
export const useCreateWebhook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateWebhookData) => webhookService.createWebhook(data),
    onSuccess: async () => {
      // Refetch the webhooks list immediately after creation
      await queryClient.refetchQueries({ queryKey: webhookKeys.lists() });
    },
  });
};

// Hook for updating webhook
export const useUpdateWebhook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateWebhookData }) =>
      webhookService.updateWebhook(id, data),
    onSuccess: async (data, variables) => {
      // Update the specific webhook in cache
      queryClient.setQueryData(webhookKeys.detail(variables.id), data);

      // Refetch webhooks list to ensure it's updated
      await queryClient.refetchQueries({ queryKey: webhookKeys.lists() });
    },
  });
};

// Hook for deleting webhook
export const useDeleteWebhook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => webhookService.deleteWebhook(id),
    onSuccess: async (_, webhookId) => {
      // Remove the webhook from cache
      queryClient.removeQueries({ queryKey: webhookKeys.detail(webhookId) });

      // Refetch webhooks list after deletion
      await queryClient.refetchQueries({ queryKey: webhookKeys.lists() });
    },
  });
};

// Hook for testing webhook
export const useTestWebhook = () => {
  return useMutation({
    mutationFn: (id: string) => webhookService.testWebhook(id),
  });
};

// Hook for prefetching webhooks
export const usePrefetchWebhooks = () => {
  const queryClient = useQueryClient();

  return (page: number, limit: number) => {
    queryClient.prefetchQuery({
      queryKey: webhookKeys.list(page, limit),
      queryFn: () => webhookService.getWebhooks({ page, limit }),
      staleTime: 2 * 60 * 1000,
    });
  };
};
