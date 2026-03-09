export type VisitGeoPoint = {
  lat: number;
  lng: number;
};

export type VisitStatusChoice = {
  value: number;
  label: string;
};

export type StartVisitInput = {
  checkinPhoto: string;
  checkinCoordinates: VisitGeoPoint;
};

export type UpdateVisitStatusInput = {
  visitId: string;
  statusValue: number;
};

export type CompleteVisitInput = {
  visitId: string;
  checkoutPhoto: string;
  checkoutCoordinates: VisitGeoPoint;
};
