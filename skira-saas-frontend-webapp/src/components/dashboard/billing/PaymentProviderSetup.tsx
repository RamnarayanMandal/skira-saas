/**
 * Payment Provider Setup Component
 * Allows organizations to setup and configure payment providers like Razorpay
 */

import { useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { usePaymentProvider } from '@/hooks/usePaymentProvider';
import { type PaymentProviderConfig } from '@/services/paymentProviderService';
import { enterprisePaymentService, PaymentConfig } from '@/services/enterprisePaymentService';
import { AlertCircle, CheckCircle, CreditCard, Settings, Trash2 } from 'lucide-react';
import { useTheme } from 'next-themes';

interface PaymentProviderSetupProps {
  organizationId: string;
}

export function PaymentProviderSetup({ organizationId }: PaymentProviderSetupProps) {
  const [isSetupMode, setIsSetupMode] = useState(false);
  const [formData, setFormData] = useState({
    keyId: '',
    keySecret: '',
    webhookSecret: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const { theme } = useTheme();

  // Use the payment provider hook
  const {
    providerStatus,
    isLoadingStatus,
    setupProvider,
    updateProvider,
    removeProvider,
    isSettingUp,
    isUpdating,
    isRemoving,
  } = usePaymentProvider(organizationId);

  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(false);

  const isLoading = isLoadingStatus || isSettingUp || isUpdating || isRemoving || loadingConfig;

  // Load payment configuration on component mount
  useEffect(() => {
    const loadPaymentConfig = async () => {
      setLoadingConfig(true);
      try {
        const result = await enterprisePaymentService.getPaymentConfig();
        console.log('🔍 Payment config result:', result);
        if (result.success && result.data) {
          console.log('✅ Setting payment config:', result.data);
          setPaymentConfig(result.data);
        } else {
          console.log('❌ Payment config failed:', result.error);
        }
      } catch (error) {
        console.error('Failed to load payment config:', error);
      } finally {
        setLoadingConfig(false);
      }
    };

    loadPaymentConfig();
  }, []);

  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!formData.keyId.trim()) {
      newErrors.keyId = 'Razorpay Key ID is required';
    } else if (!formData.keyId.startsWith('rzp_')) {
      newErrors.keyId = 'Invalid Razorpay Key ID format (should start with rzp_)';
    }

    if (!formData.keySecret.trim()) {
      newErrors.keySecret = 'Razorpay Key Secret is required';
    }

    if (!formData.webhookSecret.trim()) {
      newErrors.webhookSecret = 'Webhook Secret is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleInputChange = useCallback(
    (field: string, value: string) => {
      setFormData(prev => ({
        ...prev,
        [field]: value,
      }));

      // Clear error when user starts typing
      if (errors[field]) {
        setErrors(prev => ({
          ...prev,
          [field]: '',
        }));
      }
    },
    [errors]
  );

  const handleSetupProvider = useCallback(async () => {
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    const config: PaymentProviderConfig = {
      provider: 'razorpay',
      organizationId,
      config: {
        keyId: formData.keyId.trim(),
        keySecret: formData.keySecret.trim(),
        webhookSecret: formData.webhookSecret.trim(),
      },
    };

    await setupProvider(config);

    setIsSetupMode(false);
    setFormData({ keyId: '', keySecret: '', webhookSecret: '' });
    setErrors({});
  }, [formData, organizationId, validateForm, setupProvider]);

  const handleUpdateProvider = useCallback(async () => {
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    const config: PaymentProviderConfig = {
      provider: 'razorpay',
      organizationId,
      config: {
        keyId: formData.keyId.trim(),
        keySecret: formData.keySecret.trim(),
        webhookSecret: formData.webhookSecret.trim(),
      },
    };

    await updateProvider(config);

    setIsSetupMode(false);
    setFormData({ keyId: '', keySecret: '', webhookSecret: '' });
    setErrors({});
  }, [formData, organizationId, validateForm, updateProvider]);

  const handleRemoveProvider = useCallback(async () => {
    if (
      !confirm(
        'Are you sure you want to remove the payment provider configuration? This will disable payment processing for your organization.'
      )
    ) {
      return;
    }

    await removeProvider();

    setIsSetupMode(false);
    setFormData({ keyId: '', keySecret: '', webhookSecret: '' });
    setErrors({});
  }, [removeProvider]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Failed</Badge>;
      default:
        return <Badge variant="outline">Not Setup</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'pending':
        return <Settings className="h-5 w-5 text-yellow-600" />;
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return <CreditCard className="h-5 w-5 text-gray-600" />;
    }
  };

  if (isLoading && !providerStatus) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Payment Provider Setup
          </CardTitle>
          <CardDescription>Loading payment provider status...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Payment Provider Setup
        </CardTitle>
        <CardDescription>Configure Razorpay payment gateway for your organization</CardDescription>
      </CardHeader>
      <CardContent
        className={`
         
         ${theme === 'dark' ? 'bg-gray-900 border-blue-700' : 'bg-white border-blue-200'}
       
       
      `}
      >
        {/* Current Status */}
        {providerStatus && (
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg my-4">
            <div className="flex items-center gap-3">
              {getStatusIcon(providerStatus.status || 'not_setup')}
              <div>
                <p className="font-medium">Payment Provider Status</p>
                <p className="text-sm text-muted-foreground">{providerStatus.message}</p>
              </div>
            </div>
            {getStatusBadge(providerStatus.status || 'not_setup')}
          </div>
        )}

        {/* Configuration Status */}
        {paymentConfig && paymentConfig.providers?.length > 0 && (
          <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg my-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
              <div>
                <p className="font-medium text-green-800 dark:text-green-200">
                  Payment Provider Configured
                </p>
                <p className="text-sm text-green-600 dark:text-green-400">
                  {paymentConfig.primaryProvider?.displayName} is active and ready for payments
                </p>
              </div>
            </div>
            <Badge variant="default" className="bg-green-600 hover:bg-green-700">
              Ready
            </Badge>
          </div>
        )}

        {/* Payment Configuration */}
        {paymentConfig && (
          <div className="space-y-4 my-4">
            {(() => {
              console.log('🎨 Rendering payment config:', paymentConfig);
              return null;
            })()}
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-medium mb-2">Payment Configuration</h4>
              

              {/* Providers List */}
              <div className="mt-4">
                <h5 className="font-medium mb-2">Configured Providers</h5>
                <div className="space-y-2">
                  {paymentConfig.providers?.map((provider, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-background rounded border"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{provider.displayName}</span>
                        <Badge variant={provider.isActive ? 'default' : 'secondary'}>
                          {provider.isActive ? 'ACTIVE' : 'INACTIVE'}
                        </Badge>
                        {provider.isPrimary && (
                          <Badge variant="outline" className="text-xs">
                            Primary
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground text-right">
                        <div>Updated: {new Date(provider.updatedAt).toLocaleDateString()}</div>
                        <div>Currencies: {provider.supportedCurrencies?.join(', ')}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Setup Form */}
        {isSetupMode ? (
          <div className="space-y-4 my-4">
            <Alert
              className={`${theme === 'dark' ? 'bg-gray-800 border-blue-700' : 'bg-white border-blue-200'}`}
            >
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Enter your Razorpay API credentials. You can find these in your Razorpay Dashboard
                under Settings → API Keys.
              </AlertDescription>
            </Alert>

            <div className="space-y-4 my-4">
              <div>
                <Label htmlFor="keyId">Razorpay Key ID *</Label>
                <Input
                  id="keyId"
                  type="text"
                  placeholder="rzp_test_xxxxxxxx"
                  value={formData.keyId}
                  onChange={e => handleInputChange('keyId', e.target.value)}
                  className={errors.keyId ? 'border-red-500' : ''}
                />
                {errors.keyId && <p className="text-sm text-red-500 mt-1">{errors.keyId}</p>}
              </div>

              <div>
                <Label htmlFor="keySecret">Razorpay Key Secret *</Label>
                <Input
                  id="keySecret"
                  type="password"
                  placeholder="Enter your Razorpay key secret"
                  value={formData.keySecret}
                  onChange={e => handleInputChange('keySecret', e.target.value)}
                  className={errors.keySecret ? 'border-red-500' : ''}
                />
                {errors.keySecret && (
                  <p className="text-sm text-red-500 mt-1">{errors.keySecret}</p>
                )}
              </div>

              <div>
                <Label htmlFor="webhookSecret">Webhook Secret *</Label>
                <Input
                  id="webhookSecret"
                  type="password"
                  placeholder="Enter your webhook secret"
                  value={formData.webhookSecret}
                  onChange={e => handleInputChange('webhookSecret', e.target.value)}
                  className={errors.webhookSecret ? 'border-red-500' : ''}
                />
                {errors.webhookSecret && (
                  <p className="text-sm text-red-500 mt-1">{errors.webhookSecret}</p>
                )}
              </div>
            </div>

            <div className="flex gap-2 my-4">
              <Button
                onClick={!providerStatus?.status ? handleSetupProvider : handleUpdateProvider}
                disabled={isLoading}
                className="flex-1 h-10 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-sm"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                ) : null}
                {!providerStatus?.status ? 'Setup Provider' : 'Update Provider'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsSetupMode(false);
                  setFormData({ keyId: '', keySecret: '', webhookSecret: '' });
                  setErrors({});
                }}
                disabled={isLoading}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          /* Action Buttons */
          <div className="flex gap-2 my-4">
            {!providerStatus?.status ? (
              <Button
                onClick={() => setIsSetupMode(true)}
                className="flex-1 h-10 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-sm"
              >
                <Settings className="h-4 w-4 mr-2" />
                Setup Razorpay
              </Button>
            ) : (
              <>
                <Button
                  onClick={() => setIsSetupMode(true)}
                  variant="outline"
                  className="flex-1 h-10 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-sm"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Update Configuration
                </Button>
                <Button
                  onClick={handleRemoveProvider}
                  variant="outline"
                  disabled={isLoading}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Remove
                </Button>
              </>
            )}
          </div>
        )}

        {/* Help Text */}
        <div className="text-sm text-muted-foreground my-4">
          <p className="mb-2">
            <strong>Note:</strong> This configuration is required to process payments through
            Razorpay.
          </p>
          <ul className="list-disc list-inside space-y-1">
            <li>Use test credentials for development and testing</li>
            <li>Use live credentials for production</li>
            <li>Keep your API keys secure and never share them publicly</li>
            <li>Configure webhooks in your Razorpay dashboard to receive payment notifications</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
