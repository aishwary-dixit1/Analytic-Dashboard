import { Badge, Spinner, ErrorState } from './UI';
import { formatTime, truncateUrl } from '@/utils/format';

export default function SessionJourney({ sessionId, events, loading, error, onClose, onRetry }) {
  // Create a reversed copy of the events so the newest appears on top
  const reversedEvents = events ? [...events].reverse() : [];

  return (
    <div className="mt-7 animate-slide-in overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-200 bg-slate-50 px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="text-[0.9rem] font-semibold whitespace-nowrap">User Journey</span>
          <code className="max-w-[280px] truncate whitespace-nowrap rounded border border-gray-200 bg-white px-2 py-0.5 font-mono text-xs text-gray-500">
            {sessionId}
          </code>
        </div>
        <button 
          className="shrink-0 rounded-md border border-gray-200 px-2.5 py-1 text-sm text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900" 
          onClick={onClose} 
          aria-label="Close journey panel"
        >
          ✕
        </button>
      </div>

      <div className="max-h-[480px] overflow-y-auto p-5">
        {loading && (
          <div className="flex justify-center py-8">
            <Spinner size="md" label="Loading events…" />
          </div>
        )}

        {error && !loading && (
          <ErrorState message={error} onRetry={onRetry} />
        )}

        {!loading && !error && reversedEvents.length === 0 && (
          <div className="flex justify-center py-8">
            <p className="text-sm text-gray-500">No events found for this session.</p>
          </div>
        )}

        {!loading && !error && reversedEvents.length > 0 && (
          <ol className="flex flex-col gap-0">
            {reversedEvents.map((e, i) => {
              // Calculate chronological step number (e.g. 5 down to 1)
              const stepNumber = reversedEvents.length - i;
              
              return (
                <li key={i} className="group flex gap-3">
                  <div className="flex shrink-0 flex-col items-center">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-gray-200 bg-slate-50 text-[0.7rem] font-semibold text-gray-500">
                      {stepNumber}
                    </span>
                    {/* The line connecting the dots (automatically hides on the last/oldest item) */}
                    <span className="my-1 min-h-[12px] w-[1.5px] flex-1 bg-gray-200 group-last:hidden" aria-hidden />
                  </div>
                  <div className="min-w-0 flex-1 pb-4">
                    <div className="mb-1 flex items-center gap-2">
                      <Badge variant={e.event_type === 'click' ? 'click' : 'pageview'}>
                        {e.event_type === 'click' ? 'click' : 'page view'}
                      </Badge>
                      <span className="font-mono text-xs text-gray-400">{formatTime(e.timestamp)}</span>
                    </div>
                    <p className="break-all text-[0.82rem] text-gray-600">{truncateUrl(e.page_url, 80)}</p>
                    {e.event_type === 'click' && e.x != null && (
                      <p className="mt-0.5 font-mono text-xs text-gray-400">
                        ({Math.round(e.x)}, {Math.round(e.y)})
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}