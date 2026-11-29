export type ShipperEmail = {
  text: string;
  fileName: string | null;
};

export type NewRfp = {
  customerId: number;
  origin: string;
  destination: string;
  tons: number;
  maxTransitDays: number;
  shipperEmail: ShipperEmail;
};
