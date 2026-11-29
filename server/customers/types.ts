import type { RfpSummary } from "../rfps/types";

export type NewCustomer = {
  name: string;
  email: string;
};

export type CustomerWithRfps = {
  id: number;
  name: string;
  email: string;
  rfps: RfpSummary[];
};
