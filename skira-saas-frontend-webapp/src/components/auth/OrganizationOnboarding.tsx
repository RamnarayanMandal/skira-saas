/**
 * Organization Onboarding Component
 * Multi-step wizard for organization registration
 */

import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import {
  Building2,
  ArrowRight,
  ArrowLeft,
  Loader2,
  CheckCircle,
  AlertCircle,
  Users,
  Globe,
  Target,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { createOrganization } from '@/services/organizationService';
import { cn } from '@/lib/utils';

// Registration Schema
const registrationSchema = z.object({
  // Personal Info
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),

  // Organization Info
  organizationName: z.string().min(2, 'Organization name must be at least 2 characters'),
  organizationSlug: z
    .string()
    .min(3, 'Slug must be at least 3 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  industry: z.string().min(1, 'Please select an industry'),
  teamSize: z.string().min(1, 'Please select your team size'),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  useCase: z.string().optional(),
});

type RegistrationFormData = z.infer<typeof registrationSchema>;

interface OrganizationOnboardingProps {
  onSuccess?: () => void;
  onBack?: () => void;
  className?: string;
}

type OnboardingStep = 'personal' | 'organization' | 'details' | 'success';

const industries = [
  'Technology',
  'Healthcare',
  'Finance',
  'Education',
  'E-commerce',
  'Manufacturing',
  'Real Estate',
  'Media & Entertainment',
  'Non-profit',
  'Government',
  'Other',
];

const teamSizes = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];

export const OrganizationOnboarding: React.FC<OrganizationOnboardingProps> = ({
  onSuccess,
  onBack,
  className,
}) => {
  const [step, setStep] = useState<OnboardingStep>('personal');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const form = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      fullName: '',
      email: '',
      organizationName: '',
      organizationSlug: '',
      industry: '',
      teamSize: '',
      website: '',
      useCase: '',
    },
  });

  // Generate slug from organization name
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  // Watch organization name to auto-generate slug
  const organizationName = form.watch('organizationName');
  React.useEffect(() => {
    if (organizationName && !form.getValues('organizationSlug')) {
      form.setValue('organizationSlug', generateSlug(organizationName));
    }
  }, [organizationName, form]);

  // Handle form submission
  const onSubmit = async (data: RegistrationFormData) => {
    setIsLoading(true);
    setError('');

    try {
      const organizationData = {
        name: data.organizationName,
        slug: data.organizationSlug,
        industry: data.industry,
        teamSize: data.teamSize,
        website: data.website,
      };

      await createOrganization(organizationData);
      setStep('success');

      setTimeout(() => {
        onSuccess?.();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  // Navigation helpers
  const nextStep = () => {
    const steps: OnboardingStep[] = ['personal', 'organization', 'details'];
    const currentIndex = steps.indexOf(step);
    if (currentIndex < steps.length - 1) {
      setStep(steps[currentIndex + 1]);
    }
  };

  const prevStep = () => {
    const steps: OnboardingStep[] = ['personal', 'organization', 'details'];
    const currentIndex = steps.indexOf(step);
    if (currentIndex > 0) {
      setStep(steps[currentIndex - 1]);
    } else {
      onBack?.();
    }
  };

  // Step validation
  const isStepValid = (currentStep: OnboardingStep) => {
    switch (currentStep) {
      case 'personal':
        return (
          form.getValues('fullName') &&
          form.getValues('email') &&
          !form.formState.errors.fullName &&
          !form.formState.errors.email
        );
      case 'organization':
        return (
          form.getValues('organizationName') &&
          form.getValues('organizationSlug') &&
          !form.formState.errors.organizationName &&
          !form.formState.errors.organizationSlug
        );
      case 'details':
        return form.getValues('industry') && form.getValues('teamSize');
      default:
        return true;
    }
  };

  // Render personal info step
  const renderPersonalStep = () => (
    <div className="space-y-4">
      <div className="text-center space-y-2">
        <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
          <Users className="w-6 h-6 text-blue-600" />
        </div>
        <h3 className="text-xl font-semibold">Personal Information</h3>
        <p className="text-muted-foreground">Tell us about yourself</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input id="fullName" placeholder="Enter your full name" {...form.register('fullName')} />
          {form.formState.errors.fullName && (
            <p className="text-sm text-destructive">{form.formState.errors.fullName.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            placeholder="Enter your email address"
            {...form.register('email')}
          />
          {form.formState.errors.email && (
            <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
          )}
        </div>
      </div>
    </div>
  );

  // Render organization info step
  const renderOrganizationStep = () => (
    <div className="space-y-4">
      <div className="text-center space-y-2">
        <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
          <Building2 className="w-6 h-6 text-green-600" />
        </div>
        <h3 className="text-xl font-semibold">Organization Details</h3>
        <p className="text-muted-foreground">Set up your organization</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="organizationName">Organization Name</Label>
          <Input
            id="organizationName"
            placeholder="Enter your organization name"
            {...form.register('organizationName')}
          />
          {form.formState.errors.organizationName && (
            <p className="text-sm text-destructive">
              {form.formState.errors.organizationName.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="organizationSlug">Organization Slug</Label>
          <div className="flex">
            <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-muted-foreground text-sm">
              skira.app/
            </span>
            <Input
              id="organizationSlug"
              placeholder="your-org"
              className="rounded-l-none"
              {...form.register('organizationSlug')}
            />
          </div>
          {form.formState.errors.organizationSlug && (
            <p className="text-sm text-destructive">
              {form.formState.errors.organizationSlug.message}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            This will be your organization's unique identifier in URLs
          </p>
        </div>
      </div>
    </div>
  );

  // Render details step
  const renderDetailsStep = () => (
    <div className="space-y-4">
      <div className="text-center space-y-2">
        <div className="mx-auto w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
          <Target className="w-6 h-6 text-purple-600" />
        </div>
        <h3 className="text-xl font-semibold">Additional Details</h3>
        <p className="text-muted-foreground">Help us understand your needs</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="industry">Industry</Label>
          <Select onValueChange={value => form.setValue('industry', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select your industry" />
            </SelectTrigger>
            <SelectContent>
              {industries.map(industry => (
                <SelectItem key={industry} value={industry}>
                  {industry}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.formState.errors.industry && (
            <p className="text-sm text-destructive">{form.formState.errors.industry.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="teamSize">Team Size</Label>
          <Select onValueChange={value => form.setValue('teamSize', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select your team size" />
            </SelectTrigger>
            <SelectContent>
              {teamSizes.map(size => (
                <SelectItem key={size} value={size}>
                  {size} people
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.formState.errors.teamSize && (
            <p className="text-sm text-destructive">{form.formState.errors.teamSize.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="website">Website (Optional)</Label>
          <div className="relative">
            <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="website"
              type="url"
              placeholder="https://your-website.com"
              className="pl-10"
              {...form.register('website')}
            />
          </div>
          {form.formState.errors.website && (
            <p className="text-sm text-destructive">{form.formState.errors.website.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="useCase">How will you use Skira? (Optional)</Label>
          <Textarea
            id="useCase"
            placeholder="Tell us about your intended use case..."
            className="resize-none"
            rows={3}
            {...form.register('useCase')}
          />
        </div>
      </div>
    </div>
  );

  // Render success step
  const renderSuccessStep = () => (
    <div className="text-center space-y-4">
      <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
        <CheckCircle className="w-8 h-8 text-green-600" />
      </div>
      <div>
        <h3 className="text-xl font-semibold">Welcome to Skira!</h3>
        <p className="text-muted-foreground">Your organization has been successfully created</p>
      </div>
    </div>
  );

  // Progress indicator
  const getStepNumber = () => {
    const steps: OnboardingStep[] = ['personal', 'organization', 'details'];
    return steps.indexOf(step) + 1;
  };

  const getTotalSteps = () => 3;

  return (
    <Card className={cn('w-full max-w-lg mx-auto', className)}>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Complete Your Registration</CardTitle>
        <CardDescription>
          {step !== 'success' && (
            <span>
              Step {getStepNumber()} of {getTotalSteps()}
            </span>
          )}
        </CardDescription>

        {/* Progress bar */}
        {step !== 'success' && (
          <div className="w-full bg-muted rounded-full h-2 mt-4">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${(getStepNumber() / getTotalSteps()) * 100}%` }}
            />
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-6">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          {/* Render current step */}
          {step === 'personal' && renderPersonalStep()}
          {step === 'organization' && renderOrganizationStep()}
          {step === 'details' && renderDetailsStep()}
          {step === 'success' && renderSuccessStep()}

          {/* Error message */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Navigation buttons */}
          {step !== 'success' && (
            <div className="flex justify-between pt-4">
              <Button type="button" variant="outline" onClick={prevStep} disabled={isLoading}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>

              {step !== 'details' ? (
                <Button type="button" onClick={nextStep} disabled={!isStepValid(step) || isLoading}>
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" disabled={!isStepValid(step) || isLoading}>
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle className="mr-2 h-4 w-4" />
                  )}
                  Complete Registration
                </Button>
              )}
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
};
