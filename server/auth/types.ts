import type { UserRole } from "../db/types";

export type AuthUser = {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  customerId: number | null;
};

export type CustomerUser = AuthUser & { role: "customer"; customerId: number };

export type Credentials = {
  email: string;
  password: string;
};

export type NewAdmin = Credentials & {
  name: string;
};

export type Registration = NewAdmin & {
  company: string;
};

export type LoginResult = {
  role: UserRole;
  redirectTo: string;
};
