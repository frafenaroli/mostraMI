import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { filtersFromParams, filtersToParams } from './exhibits';

// The URL holds the filters, so the list and the map share them and the
// browser's back button restores them. Other parameters are left alone.
export function useFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => filtersFromParams(searchParams), [searchParams]);
  const setFilters = (next) => setSearchParams(filtersToParams(next, searchParams), { replace: true });
  return { filters, setFilters, searchParams, setSearchParams };
}
