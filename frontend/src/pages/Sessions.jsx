import { useState, useCallback, useEffect } from 'react';
import { fetchSessions, fetchSessionEvents } from '@/api';
import { useAsync } from '@/hooks/useAsync';
import SessionTable from '@/components/SessionTable';
import SessionJourney from '@/components/SessionJourney';
import { Spinner, ErrorState, EmptyState, StatCard } from '@/components/UI';

// 1 minutes in milliseconds
const POLL_INTERVAL = 1 * 60 * 1000; 

export default function Sessions() {
  const { data, loading, error, refetch } = useAsync(fetchSessions, []);
  
  const [selectedId, setSelectedId] = useState(null);
  const [journeyData, setJourneyData] = useState({ events: null, loading: false, error: null });

  // Supports silent fetching to prevent UI flicker during background polling
  const loadJourney = useCallback(async (sessionId, isSilentRefresh = false) => {
    // If it's a background refresh, don't clear the existing events so the UI doesn't flash
    if (!isSilentRefresh) {
      setJourneyData({ events: null, loading: true, error: null });
    }

    try {
      const result = await fetchSessionEvents(sessionId);
      setJourneyData({ events: result.data, loading: false, error: null });
    } catch (err) {
      setJourneyData((prev) => ({ ...prev, loading: false, error: err.message }));
    }
  }, []);

  // 2. Handle row clicks
  const handleSelect = useCallback((sessionId) => {
    if (selectedId === sessionId) {
      setSelectedId(null);
      setJourneyData({ events: null, loading: false, error: null });
      return;
    }
    
    setSelectedId(sessionId);
    loadJourney(sessionId);
  }, [selectedId, loadJourney]);

  const handleClose = useCallback(() => {
    setSelectedId(null);
    setJourneyData({ events: null, loading: false, error: null });
  }, []);

  // Triggered manually or via polling interval
  const handleGlobalRefresh = useCallback(() => {
    refetch(); // Refreshes the main Session Table
    if (selectedId) {
      loadJourney(selectedId, true); // Silently refreshes the open Journey panel
    }
  }, [refetch, selectedId, loadJourney]);

  // Background polling
  useEffect(() => {
    const interval = setInterval(() => {
      handleGlobalRefresh();
    }, POLL_INTERVAL);

    // Cleanup interval on unmount or when dependencies change
    return () => clearInterval(interval);
  }, [handleGlobalRefresh]);

  const sessions = data?.data ?? [];
  const totalEvents = sessions.reduce((sum, s) => sum + s.total_events, 0);
  const totalClicks = sessions.reduce((sum, s) => sum + s.click_count, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[1.6rem] font-bold tracking-tight text-gray-900">Sessions</h1>
          <p className="mt-1 text-sm text-gray-600">Click a row to explore the user journey.</p>
        </div>
        <button 
          className="whitespace-nowrap rounded-md border border-gray-200 bg-white px-4 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-slate-50 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50" 
          onClick={handleGlobalRefresh} 
          disabled={loading}
        >
          {loading ? 'Refreshing…' : '↻ Refresh'}
        </button>
      </div>

      {/* Stats row */}
      {!loading && !error && sessions.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          <StatCard label="Total sessions" value={sessions.length} />
          <StatCard label="Total events"   value={totalEvents} />
          <StatCard label="Total clicks"   value={totalClicks} />
        </div>
      )}

      {/* Loading */}
      {loading && !data && (
        <div className="flex justify-center py-16">
          <Spinner size="lg" label="Loading sessions…" />
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <ErrorState message={error} onRetry={refetch} />
      )}

      {/* Empty */}
      {!loading && !error && sessions.length === 0 && (
        <EmptyState
          icon="📡"
          title="No sessions yet"
          description="Open demo.html in your browser and click around to generate tracking events."
        />
      )}

      {/* Session table */}
      {!error && sessions.length > 0 && (
        <>

          <p className="mb-2 text-sm text-red-500">
            Click on any session ID in the table to view the detailed user journey, including event timestamps and click coordinates.
          </p>


          <SessionTable
            sessions={sessions}
            selectedId={selectedId}
            onSelect={handleSelect}
          />

          {/* Journey panel */}
          {selectedId && (
            <SessionJourney
              sessionId={selectedId}
              events={journeyData.events}
              loading={journeyData.loading}
              error={journeyData.error}
              onClose={handleClose}
              onRetry={() => loadJourney(selectedId)}
            />
          )}
        </>
      )}
    </div>
  );
}