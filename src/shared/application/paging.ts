/** One page of a list endpoint. */
export interface Page<T> {
  data: T[];
  meta: { page: number; pageSize: number; total: number };
}

/** Query every list endpoint accepts. Unset keys are not sent. */
export interface ListQuery {
  q?: string;
  status?: string;
  branch?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
  sort?: string;
  [extra: string]: string | number | boolean | undefined;
}

export function totalPages(meta: Page<unknown>['meta']): number {
  return Math.max(1, Math.ceil(meta.total / Math.max(1, meta.pageSize)));
}
