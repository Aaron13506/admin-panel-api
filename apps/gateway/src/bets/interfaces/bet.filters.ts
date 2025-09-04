import { betStatus } from '@prisma/client';

/**
 * Interface for params in bet list endpoint
 */
export interface BetsFilter {
  type?: string;
  status?: betStatus;
  client?: string;
  user?: string;
  ticket?: string;
  take?: number;
  page?: number;
}
