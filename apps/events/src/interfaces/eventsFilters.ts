/**
 * Interface for params in events list endpoint
 */
export interface EventsFilter {
  sport?: string[];
  league?: string[];
  country?: string[];
  startDate?: Date;
  endDate?: Date;
  status?: string;
  promoted?: boolean;
  outcomes?: string[];
  take?: number;
  page?: number;
  clientConfig?: string; // This will be used to extract bettypes by sports
}
