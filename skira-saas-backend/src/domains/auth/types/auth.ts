export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface JWTPayload {
  userId: string;
  mobileNumber: string;
  type: 'access' | 'refresh';
  iat?: number;
  exp?: number;
}

export interface OtpGenerateRequest {
  mobileNumber: string;
}

export interface OtpVerifyRequest {
  mobileNumber: string;
  otp: string;
}

export interface UserProfile {
  id: string;
  mobile?: string;
  fullName?: string;
  email?: string;
  isActive: boolean;
  authMethod: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  tokens?: AuthTokens;
  user?: UserProfile;
}

export interface OtpResponse {
  success: boolean;
  message: string;
  data?: {
    identifier: string;
    expiresIn: number;
  };
}

export interface AuthenticatedUser {
  userId: string;
  organizationId?: string;
  email?: string;
  mobileNumber?: string;
  fullName?: string;
  role?: string;
  permissions?: string[];
}

import { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}
