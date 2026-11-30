export type LoginResponse = {
  role: "admin" | "customer";
  redirectTo: string;
};

export type RegisterInput = {
  name: string;
  company: string;
  email: string;
  password: string;
  confirmPassword: string;
};
