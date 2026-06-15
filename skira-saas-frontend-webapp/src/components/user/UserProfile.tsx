/**
 * User Profile Component
 * Displays and allows editing of user profile information
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

import { Separator } from '@/components/ui/separator';
import {
  User,
  Mail,
  Phone,
  Calendar,
  Shield,
  Edit3,
  Save,
  X,
  Activity,
  AlertCircle,
} from 'lucide-react';
import { useUserProfile, useUpdateUserProfile, useUserStats } from '@/hooks/useUserProfile';
import type { UserProfile, UpdateUserProfileRequest } from '@/services/userService';

export function UserProfile() {
  const { data: profile, isLoading: profileLoading, error: profileError } = useUserProfile();
  const { data: stats } = useUserStats();
  const updateProfile = useUpdateUserProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UpdateUserProfileRequest>({
    fullName: '',
    email: '',
  });

  // Initialize form data when profile loads
  React.useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        email: profile.email || '',
      });
    }
  }, [profile]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync(formData);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        email: profile.email || '',
      });
    }
    setIsEditing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'inactive':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'suspended':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSecurityScoreColor = (score: string) => {
    switch (score) {
      case 'high':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (profileLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              User Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (profileError) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 text-red-600">
            <AlertCircle className="h-5 w-5" />
            <span>Failed to load user profile. Please try again.</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!profile) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-gray-500">No profile data available</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Information */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profile Information
            </CardTitle>
            {!isEditing ? (
              <Button
                onClick={() => setIsEditing(true)}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Edit3 className="h-4 w-4" />
                Edit Profile
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button
                  onClick={handleSave}
                  disabled={updateProfile.isPending}
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Save className="h-4 w-4" />
                  {updateProfile.isPending ? 'Saving...' : 'Save'}
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="mobileNumber">Mobile Number</Label>
                <div className="flex items-center gap-2 mt-1">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium">
                    {profile.mobileNumber || profile.mobile || 'Not provided'}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    Primary
                  </Badge>
                </div>
              </div>

              <div>
                <Label htmlFor="fullName">Full Name</Label>
                {isEditing ? (
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={e => handleInputChange('fullName', e.target.value)}
                    placeholder="Enter your full name"
                    className="mt-1"
                  />
                ) : (
                  <div className="flex items-center gap-2 mt-1">
                    <User className="h-4 w-4 text-gray-500" />
                    <span className="text-sm font-medium">
                      {profile.fullName || 'Not provided'}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="email">Email Address</Label>
                {isEditing ? (
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={e => handleInputChange('email', e.target.value)}
                    placeholder="Enter your email address"
                    className="mt-1"
                  />
                ) : (
                  <div className="flex items-center gap-2 mt-1">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span className="text-sm font-medium">{profile.email || 'Not provided'}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Account Status</Label>
                <div className="mt-1">
                  <Badge
                    className={getStatusColor(
                      profile.status || (profile.isActive ? 'active' : 'inactive')
                    )}
                  >
                    {(profile.status || (profile.isActive ? 'active' : 'inactive'))
                      .charAt(0)
                      .toUpperCase() +
                      (profile.status || (profile.isActive ? 'active' : 'inactive')).slice(1)}
                  </Badge>
                </div>
              </div>

              <div>
                <Label>Authentication Method</Label>
                <div className="flex items-center gap-2 mt-1">
                  <Shield className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium">
                    {(
                      profile.authenticationMethod ||
                      profile.authMethod ||
                      'unknown'
                    ).toUpperCase()}
                  </span>
                </div>
              </div>

              <div>
                <Label>Account Created</Label>
                <div className="flex items-center gap-2 mt-1">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium">
                    {new Date(profile.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* User Statistics */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Account Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Simple stats display for basic API response */}
            {stats.totalUsers !== undefined && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-2">
                  <Label className="text-sm text-gray-500">Total Users</Label>
                  <div className="text-2xl font-bold">{stats.totalUsers}</div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm text-gray-500">OTP Users</Label>
                  <div className="text-2xl font-bold">{stats.otpUsers}</div>
                </div>
              </div>
            )}

            {/* Detailed stats display */}
            {(stats.accountAge !== undefined || stats.totalLogins !== undefined) && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <Label className="text-sm text-gray-500">Account Age</Label>
                    <div className="text-2xl font-bold">{stats.accountAge || 0} days</div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm text-gray-500">Total Logins</Label>
                    <div className="text-2xl font-bold">{stats.totalLogins || 0}</div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm text-gray-500">Profile Completeness</Label>
                    <div className="text-2xl font-bold">{stats.profileCompleteness || 0}%</div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm text-gray-500">Security Score</Label>
                    <div className="flex items-center gap-2">
                      <Badge
                        className={getSecurityScoreColor(
                          stats.securitySummary?.securityScore || 'medium'
                        )}
                      >
                        {(stats.securitySummary?.securityScore || 'medium').toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </div>

                <Separator className="my-6" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-semibold">Notification Statistics</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Total Sent:</span>
                        <span className="font-medium">
                          {stats.notificationStats?.totalSent || 0}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Delivered:</span>
                        <span className="font-medium">
                          {stats.notificationStats?.totalDelivered || 0}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Delivery Rate:</span>
                        <span className="font-medium">
                          {stats.notificationStats?.deliveryRate || 0}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-semibold">Security Summary</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Failed Login Attempts:</span>
                        <span className="font-medium">
                          {stats.securitySummary?.failedLoginAttempts || 0}
                        </span>
                      </div>
                      {stats.securitySummary?.lastSecurityEvent && (
                        <div className="flex justify-between text-sm">
                          <span>Last Security Event:</span>
                          <span className="font-medium">
                            {new Date(stats.securitySummary.lastSecurityEvent).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
