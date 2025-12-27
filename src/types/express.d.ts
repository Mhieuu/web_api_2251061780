declare global {
  namespace Express {
    interface UserPayload {
      id: number;
      email: string;
      role: string;
      full_name?: string;
    }
    interface Request {
      user?: UserPayload;
    }
  }
}

export {};
