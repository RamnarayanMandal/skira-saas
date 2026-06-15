/**
 * OTP Login Form Component
 * Handles login with mobile number and OTP verification
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Phone, Lock, Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import { useGenerateOtp, useVerifyOtp } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';

export function OtpLoginForm() {
  const generateOtp = useGenerateOtp();
  const verifyOtp = useVerifyOtp();

  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
  const [mobileNumber, setMobileNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleMobileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!mobileNumber.trim()) {
      setErrors({ mobileNumber: 'Mobile number is required' });
      return;
    }

    try {
      await generateOtp.mutateAsync({ mobileNumber: mobileNumber.trim() });
      setStep('otp');
      setErrors({});
    } catch (error) {
      console.error('Failed to generate OTP:', error);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!otp.trim()) {
      setErrors({ otp: 'OTP is required' });
      return;
    }

    try {
      await verifyOtp.mutateAsync({
        mobileNumber: mobileNumber.trim(),
        otp: otp.trim(),
      });
      // Navigation will be handled by the useVerifyOtp hook
    } catch (error) {
      console.error('Failed to verify OTP:', error);
    }
  };

  const handleResendOtp = async () => {
    try {
      await generateOtp.mutateAsync({ mobileNumber: mobileNumber.trim() });
    } catch (error) {
      console.error('Failed to resend OTP:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    if (field === 'mobileNumber') {
      setMobileNumber(value);
    } else if (field === 'otp') {
      setOtp(value);
    }

    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const goBackToMobile = () => {
    setStep('mobile');
    setOtp('');
    setErrors({});
  };

  if (step === 'otp') {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Enter OTP</CardTitle>
          <p className="text-center text-muted-foreground">
            We've sent a 6-digit code to {mobileNumber}
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleOtpSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="otp">OTP Code</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-muted-foreground" />
                </div>
                <Input
                  id="otp"
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={e => handleInputChange('otp', e.target.value)}
                  className={`pl-10 ${errors.otp ? 'border-red-500' : ''}`}
                  disabled={verifyOtp.isPending}
                  maxLength={6}
                />
              </div>
              {errors.otp && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.otp}
                </p>
              )}
            </div>

            {verifyOtp.error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {verifyOtp.error.message || 'OTP verification failed. Please try again.'}
                </AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={verifyOtp.isPending}>
              {verifyOtp.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify OTP'
              )}
            </Button>

            <div className="text-center space-y-2">
              <Button
                type="button"
                variant="ghost"
                onClick={handleResendOtp}
                disabled={generateOtp.isPending}
                className="text-sm"
              >
                {generateOtp.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Didn't receive code? Resend"
                )}
              </Button>

              <Button type="button" variant="ghost" onClick={goBackToMobile} className="text-sm">
                <ArrowLeft className="mr-2 h-3 w-3" />
                Change mobile number
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center">Sign In with OTP</CardTitle>
        <p className="text-center text-muted-foreground">
          Enter your mobile number to receive a verification code
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleMobileSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mobileNumber">Mobile Number</Label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Phone className="h-4 w-4 text-muted-foreground" />
              </div>
              <Input
                id="mobileNumber"
                type="tel"
                placeholder="Enter your mobile number"
                value={mobileNumber}
                onChange={e => handleInputChange('mobileNumber', e.target.value)}
                className={`pl-10 ${errors.mobileNumber ? 'border-red-500' : ''}`}
                disabled={generateOtp.isPending}
              />
            </div>
            {errors.mobileNumber && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.mobileNumber}
              </p>
            )}
          </div>

          {generateOtp.error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {generateOtp.error.message || 'Failed to send OTP. Please try again.'}
              </AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" disabled={generateOtp.isPending}>
            {generateOtp.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending OTP...
              </>
            ) : (
              'Send OTP'
            )}
          </Button>

          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Or{' '}
              <Link to="/login" className="text-primary hover:underline font-medium">
                sign in with password
              </Link>
            </p>
            <p className="text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link to="/signup" className="text-primary hover:underline font-medium">
                Sign up
              </Link>
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
