/**
 * Subscription Refresh Service
 * Handles subscription status updates across the application
 */

import { toast } from 'sonner';

export interface SubscriptionUpdateEvent {
  planId: string;
  planName: string;
  billingCycle: 'monthly' | 'yearly';
  paymentId: string;
  subscriptionId?: string;
  timestamp: string;
}

class SubscriptionRefreshService {
  init(): void {
    console.log('🔄 Initializing subscription refresh service');

    window.addEventListener('subscription-updated', (event: Event) => {
      const customEvent = event as CustomEvent<SubscriptionUpdateEvent>;
      this.handleSubscriptionUpdate(customEvent.detail);
    });
  }

  private handleSubscriptionUpdate(updateData: SubscriptionUpdateEvent): void {
    console.log('🔄 Processing subscription update:', updateData);

    // Show global success message
    toast.success(`Welcome to ${updateData.planName}!`, {
      description: `Your ${updateData.billingCycle} subscription is now active.`,
      duration: 5000,
    });

    // Dispatch refresh events
    window.dispatchEvent(new CustomEvent('refresh-billing-data'));
    window.dispatchEvent(new CustomEvent('refresh-user-data'));
    window.dispatchEvent(new CustomEvent('refresh-api-limits'));

    console.log('✅ Component refresh events dispatched');
  }
}

export const subscriptionRefreshService = new SubscriptionRefreshService();

if (typeof window !== 'undefined') {
  subscriptionRefreshService.init();
}
