export type TripStatus = 'forming' | 'filling' | 'full';

export interface TripMember {
  label: string;
}

export interface Trip {
  id: string;
  route: string;
  date: string;
  status: TripStatus;
  spacesTotal: number;
  spacesTaken: number;
  members: TripMember[];
}

export interface InterestPayload {
  tripId: string;
  fullName: string;
  email: string;
}
