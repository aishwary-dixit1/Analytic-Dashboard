import { useState, useEffect, useCallback } from 'react';
import { fetchPages, fetchHeatmap } from '@/api';
import { useAsync } from '@/hooks/useAsync';
import HeatmapCanvas from '@/components/HeatmapCanvas';
import { Spinner, ErrorState, EmptyState, StatCard } from '@/components/UI';
import { truncateUrl } from '@/utils/format';

// 1 minutes in milliseconds
const POLL_INTERVAL = 1 * 60 * 1000;

export default function HeatmapPage() {
  // Grab the refetch function from useAsync
  const { data: pagesData, loading: pagesLoading, error: pagesError, refetch: refetchPages } = useAsync(fetchPages, []);
  
  const [selectedPage, setSelectedPage] = useState('');
  const [clicks, setClicks] = useState([]);
  const [clicksLoading, setClicksLoading] = useState(false);
  const [clicksError, setClicksError] = useState(null);

  // 1. Extracted fetch logic for clicks to support silent background refreshes
  const loadClicks = useCallback(async (pageUrl, isSilentRefresh = false) => {
    if (!pageUrl) return;
    
    // Don't flash the spinner if it's just a background poll
    if (!isSilentRefresh) {
      setClicksLoading(true);
    }
    setClicksError(null);

    try {
      const res = await fetchHeatmap(pageUrl);
      setClicks(res.data);
    } catch (err) {
      setClicksError(err.message);
    } finally {
      if (!isSilentRefresh) {
        setClicksLoading(false);
      }
    }
  }, []);

  // Auto-select first page when the page list loads
  useEffect(() => {
    if (pagesData?.data?.length && !selectedPage) {
      setSelectedPage(pagesData.data[0]);
    }
  }, [pagesData, selectedPage]);

  // Fetch clicks whenever the selected page changes in the dropdown
  useEffect(() => {
    if (selectedPage) {
      loadClicks(selectedPage, false);
    }
  }, [selectedPage, loadClicks]);

  // 2. Global Refresh: Updates the URL dropdown list AND the canvas data
  const handleGlobalRefresh = useCallback(() => {
    refetchPages(); // Refreshes the URL list
    if (selectedPage) {
      loadClicks(selectedPage, true); // Silently refreshes the canvas data
    }
  }, [refetchPages, selectedPage, loadClicks]);

  // 3. Polling Mechanism: Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      handleGlobalRefresh();
    }, POLL_INTERVAL);

    // Cleanup interval on unmount or when dependencies change
    return () => clearInterval(interval);
  }, [handleGlobalRefresh]);

  const pages = pagesData?.data ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[1.6rem] font-bold tracking-tight text-gray-900">Click Heatmap</h1>
          <p className="mt-1 text-sm text-gray-600">See where users click on each page.</p>
        </div>
        
        {/* Added Refresh Button */}
        <button
          className="whitespace-nowrap rounded-md border border-gray-200 bg-white px-4 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-slate-50 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={handleGlobalRefresh}
          disabled={pagesLoading && !pagesData}
        >
          {(pagesLoading || clicksLoading) ? 'Refreshing…' : '↻ Refresh'}
        </button>
      </div>

      {/* Pages Loading: Added !pagesData check to prevent unmounting UI during polling */}
      {pagesLoading && !pagesData && (
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      )}

      {/* Pages Error */}
      {pagesError && !pagesLoading && (
        <ErrorState message={pagesError} onRetry={handleGlobalRefresh} />
      )}

      {/* No pages tracked yet */}
      {!pagesLoading && !pagesError && pages.length === 0 && (
        <EmptyState
          icon="🖱️"
          title="No click data yet"
          description="Visit demo.html and click around on the page to record click events."
        />
      )}

      {/* Controls + Heatmap */}
      {!pagesError && pages.length > 0 && (
        <>
          <div className="flex max-w-[640px] flex-col gap-1.5">
            <label htmlFor="page-select" className="text-xs font-semibold uppercase tracking-wider text-gray-600">
              Page URL
            </label>
            <select
              id="page-select"
              className="w-full appearance-none rounded-md border border-gray-200 bg-white bg-[url('data:image/svg+xml,%3Csvg_xmlns=\'http://www.w3.org/2000/svg\'_width=\'12\'_height=\'12\'_viewBox=\'0_0_12_12\'%3E%3Cpath_fill=\'%236b6b65\'_d=\'M6_8L1_3h10z\'/%3E%3C/svg%3E')] bg-[position:right_12px_center] bg-no-repeat py-2 pl-3.5 pr-8 font-mono text-[0.82rem] text-gray-900 focus:outline-2 focus:outline-offset-1 focus:outline-blue-600 cursor-pointer"
              value={selectedPage}
              onChange={(e) => setSelectedPage(e.target.value)}
            >
              {pages.map((p) => (
                <option key={p} value={p}>{truncateUrl(p, 80)}</option>
              ))}
            </select>
          </div>

          {/* Stats */}
          {!clicksLoading && !clicksError && clicks.length > 0 && (
            <div className="grid max-w-[320px] grid-cols-1 gap-4">
              <StatCard label="Total clicks" value={clicks.length} sub={`on selected page`} />
            </div>
          )}

          {/* Clicks Loading */}
          {clicksLoading && (
            <div className="flex justify-center py-12"><Spinner size="md" /></div>
          )}

          {/* Clicks Error */}
          {clicksError && !clicksLoading && (
            <ErrorState message={clicksError} onRetry={() => loadClicks(selectedPage)} />
          )}

          {/* No Clicks for this specific page */}
          {!clicksLoading && !clicksError && clicks.length === 0 && selectedPage && (
            <EmptyState
              icon="📍"
              title="No clicks on this page"
              description="Select a different page or click around on the demo to record clicks."
            />
          )}

          {/* Heatmap Canvas */}
          {!clicksLoading && !clicksError && clicks.length > 0 && (
            <HeatmapCanvas clicks={clicks} />
          )}
        </>
      )}
    </div>
  );
}