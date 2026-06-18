import { formatDateTime, duration } from '@/utils/format';

export default function SessionTable({ sessions, selectedId, onSelect }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="border-b border-gray-200 bg-slate-50 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Session ID</th>
            <th className="border-b border-gray-200 bg-slate-50 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Events</th>
            <th className="border-b border-gray-200 bg-slate-50 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Clicks</th>
            <th className="border-b border-gray-200 bg-slate-50 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Pages</th>
            <th className="border-b border-gray-200 bg-slate-50 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">First seen</th>
            <th className="border-b border-gray-200 bg-slate-50 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Duration</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((s) => (
            <tr
              key={s.session_id}
              className={`group cursor-pointer outline-none transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600 ${
                s.session_id === selectedId ? 'bg-blue-50 hover:bg-blue-50' : ''
              }`}
              onClick={() => onSelect(s.session_id)}
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onSelect(s.session_id)}
              role="button"
              aria-pressed={s.session_id === selectedId}
            >
              <td className={`border-b border-gray-200 px-4 py-3 align-middle group-last:border-0 ${s.session_id === selectedId ? 'border-b-blue-200' : ''}`}>
                <code className="inline-block max-w-[260px] truncate whitespace-nowrap rounded border border-gray-200 bg-slate-100 px-2 py-0.5 font-mono text-[0.78rem] text-gray-600 align-middle">
                  {s.session_id}
                </code>
              </td>
              <td className={`border-b border-gray-200 px-4 py-3 text-center align-middle group-last:border-0 ${s.session_id === selectedId ? 'border-b-blue-200' : ''}`}>
                <span className="inline-block min-w-[28px] rounded-full bg-green-100 px-2 py-0.5 text-center text-[0.78rem] font-semibold text-green-700">
                  {s.total_events}
                </span>
              </td>
              <td className={`border-b border-gray-200 px-4 py-3 text-center align-middle group-last:border-0 ${s.session_id === selectedId ? 'border-b-blue-200' : ''}`}>
                <span className="inline-block min-w-[28px] rounded-full bg-blue-100 px-2 py-0.5 text-center text-[0.78rem] font-semibold text-blue-700">
                  {s.click_count}
                </span>
              </td>
              <td className={`border-b border-gray-200 px-4 py-3 text-center align-middle group-last:border-0 ${s.session_id === selectedId ? 'border-b-blue-200' : ''}`}>
                {s.pages_visited}
              </td>
              <td className={`border-b border-gray-200 px-4 py-3 align-middle group-last:border-0 ${s.session_id === selectedId ? 'border-b-blue-200' : ''}`}>
                <span className="text-[0.82rem] text-gray-600">{formatDateTime(s.first_seen)}</span>
              </td>
              <td className={`border-b border-gray-200 px-4 py-3 align-middle group-last:border-0 ${s.session_id === selectedId ? 'border-b-blue-200' : ''}`}>
                <span className="font-mono text-[0.82rem] text-gray-500">{duration(s.first_seen, s.last_seen)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}