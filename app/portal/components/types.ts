export type NewRfpInput = {
  origin: string;
  destination: string;
  tons: string;
  maxTransitDays: string;
  shipperEmail: string;
};

export type RfpCreated = {
  rfpId: number;
};
