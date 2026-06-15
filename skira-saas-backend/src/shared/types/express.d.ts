declare namespace Express {
  export interface Request {
    user?: {
      userId: string;
      id?: string; // Alias for compatibility
      email?: string;
      mobile?: string;
      mobileNumber?: string;
      organizationId?: string;
      teamId?: string;
    };
  }
}
