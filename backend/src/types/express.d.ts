import "express";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: string;
  businessId?: string;
  subscriptionId?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
