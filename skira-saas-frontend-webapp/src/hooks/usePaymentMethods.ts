import { useQuery } from '@tanstack/react-query';
import { paymentMethodsService } from '@/services/paymentMethodsService';
import { type PaymentMethod } from '@/services/subscriptionService';

export function usePaymentMethods(organizationId: string) {
  return useQuery({
    queryKey: ['payment-methods', organizationId],
    queryFn: async (): Promise<PaymentMethod[]> => {
      if (!organizationId) {
        return [];
      }
      return await paymentMethodsService.getPaymentMethods(organizationId);
    },
    enabled: !!organizationId,
    staleTime: 3 * 60 * 1000, // 3 minutes
    retry: 2,
  });
}
