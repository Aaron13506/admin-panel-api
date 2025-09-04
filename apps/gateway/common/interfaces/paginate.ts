/**
 * Interface for paginate results
 */
export interface PaginatedResult<T> {
  statusCode?: number;
  message?: string;
  list: T[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}
