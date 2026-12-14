import { message } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import type { PaginatedResult } from '../types';

export function useCmsTable<
  T,
  F extends Record<string, string | undefined> = Record<string, string | undefined>,
>(
  fetcher: (params: Record<string, string | number | undefined>) => Promise<PaginatedResult<T>>,
  initialFilters: F = {} as F,
) {
  const [items, setItems] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [filters, setFilters] = useState<F>(initialFilters);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 280);
    return () => clearTimeout(timer);
  }, [search]);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetcher({
        search: debouncedSearch || undefined,
        limit: pageSize,
        offset: (page - 1) * pageSize,
        ...filters,
      });
      setItems(res.items);
      setTotal(res.total);
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, fetcher, filters, page, pageSize]);

  useEffect(() => {
    reload();
  }, [reload]);

  return {
    items,
    total,
    loading,
    search,
    setSearch: (v: string) => {
      setPage(1);
      setSearch(v);
    },
    page,
    pageSize,
    setPagination: (nextPage: number, nextSize: number) => {
      setPage(nextPage);
      setPageSize(nextSize);
    },
    filters,
    setFilter: (key: keyof F, val: string | undefined) => {
      setPage(1);
      setFilters((prev) => ({ ...prev, [key]: val }));
    },
    resetFilters: () => {
      setPage(1);
      setSearch('');
      setDebouncedSearch('');
      setFilters(initialFilters);
    },
    reload,
  };
}
