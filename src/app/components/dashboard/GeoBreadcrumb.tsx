/**
 * GeoBreadcrumb — geographic drilldown navigation trail.
 * Reads filter state and renders: India > State > District > Block
 * Clicking a segment clears all deeper levels.
 * Requirements 9.9, 12.6
 */
import { MapPin } from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../ui/breadcrumb';
import { useFilters } from '../../../lib/context/FilterContext';

export function GeoBreadcrumb() {
  const { filters, updateFilter } = useFilters();

  const clearToNational = () => {
    updateFilter('state', undefined);
    updateFilter('district', undefined);
    updateFilter('block', undefined);
  };

  const clearToState = () => {
    updateFilter('district', undefined);
    updateFilter('block', undefined);
  };

  const clearToDistrict = () => {
    updateFilter('block', undefined);
  };

  // Determine the deepest active level
  const isNational = !filters.state;
  const isState = !!filters.state && !filters.district;
  const isDistrict = !!filters.district && !filters.block;
  const isBlock = !!filters.block;

  return (
    <Breadcrumb className="mb-4">
      <BreadcrumbList>
        <BreadcrumbItem>
          <MapPin className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
        </BreadcrumbItem>

        {/* India — always shown */}
        <BreadcrumbItem>
          {isNational ? (
            <BreadcrumbPage>India</BreadcrumbPage>
          ) : (
            <BreadcrumbLink
              href="#"
              onClick={(e) => { e.preventDefault(); clearToNational(); }}
              aria-label="Navigate to national view"
            >
              India
            </BreadcrumbLink>
          )}
        </BreadcrumbItem>

        {/* State */}
        {filters.state && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {isState ? (
                <BreadcrumbPage>{filters.state}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink
                  href="#"
                  onClick={(e) => { e.preventDefault(); clearToState(); }}
                  aria-label={`Navigate to ${filters.state} state view`}
                >
                  {filters.state}
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </>
        )}

        {/* District */}
        {filters.district && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {isDistrict ? (
                <BreadcrumbPage>{filters.district}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink
                  href="#"
                  onClick={(e) => { e.preventDefault(); clearToDistrict(); }}
                  aria-label={`Navigate to ${filters.district} district view`}
                >
                  {filters.district}
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </>
        )}

        {/* Block */}
        {filters.block && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{filters.block}</BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
