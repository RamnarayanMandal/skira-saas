import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  paymentProviderService,
  type PaymentProviderConfig,
} from '@/services/paymentProviderService';
import { toast } from 'sonner';

export function usePaymentProvider(organizationId: string) {
  const queryClient = useQueryClient();

  // Query for payment provider status
  const {
    data: providerStatus,
    isLoading: isLoadingStatus,
    error: statusError,
    refetch: refetchStatus,
  } = useQuery({
    queryKey: ['payment-provider-status', organizationId],
    queryFn: async () => {
      if (!organizationId) {
        return null;
      }
      const response = await paymentProviderService.getPaymentProviderStatus(organizationId);
      return response.success ? response.data : null;
    },
    enabled: !!organizationId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });

  // Setup payment provider mutation
  const setupProviderMutation = useMutation({
    mutationFn: async (config: PaymentProviderConfig) => {
      return await paymentProviderService.setupPaymentProvider(config);
    },
    onSuccess: response => {
      if (response.success) {
        toast.success('Payment provider setup successful!', {
          description: response.data?.message,
        });
        queryClient.invalidateQueries({ queryKey: ['payment-provider-status', organizationId] });
      } else {
        toast.error('Payment provider setup failed', {
          description: response.error,
        });
      }
    },
    onError: error => {
      console.error('Payment provider setup error:', error);
      toast.error('Payment provider setup failed', {
        description: 'Please try again or contact support',
      });
    },
  });

  // Update payment provider mutation
  const updateProviderMutation = useMutation({
    mutationFn: async (config: PaymentProviderConfig) => {
      return await paymentProviderService.updatePaymentProvider(config);
    },
    onSuccess: response => {
      if (response.success) {
        toast.success('Payment provider updated successfully!', {
          description: response.data?.message,
        });
        queryClient.invalidateQueries({ queryKey: ['payment-provider-status', organizationId] });
      } else {
        toast.error('Payment provider update failed', {
          description: response.error,
        });
      }
    },
    onError: error => {
      console.error('Payment provider update error:', error);
      toast.error('Payment provider update failed', {
        description: 'Please try again or contact support',
      });
    },
  });

  // Remove payment provider mutation
  const removeProviderMutation = useMutation({
    mutationFn: async () => {
      return await paymentProviderService.removePaymentProvider(organizationId);
    },
    onSuccess: response => {
      if (response.success) {
        toast.success('Payment provider removed successfully');
        queryClient.invalidateQueries({ queryKey: ['payment-provider-status', organizationId] });
      } else {
        toast.error('Failed to remove payment provider', {
          description: response.error,
        });
      }
    },
    onError: error => {
      console.error('Payment provider removal error:', error);
      toast.error('Failed to remove payment provider', {
        description: 'Please try again or contact support',
      });
    },
  });

  return {
    // Status
    providerStatus,
    isLoadingStatus,
    statusError,
    refetchStatus,

    // Mutations
    setupProvider: setupProviderMutation.mutateAsync,
    updateProvider: updateProviderMutation.mutateAsync,
    removeProvider: removeProviderMutation.mutateAsync,

    // Loading states
    isSettingUp: setupProviderMutation.isPending,
    isUpdating: updateProviderMutation.isPending,
    isRemoving: removeProviderMutation.isPending,
  };
}
