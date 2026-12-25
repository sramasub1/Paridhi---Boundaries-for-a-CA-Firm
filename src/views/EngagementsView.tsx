import React, { useEffect, useState } from 'react';
import { FileText, X } from 'lucide-react';
import type { EngagementMetrics, Staff } from '../types';
import {
  formatDateShort,
  formatHours,
  formatINR,
  formatINRCompact,
  parseLetterClauses,
} from '../utils/format';
import { OutcomePill, ReviewStatusPill } from '../components/StatusPill';

interface EngagementsViewProps {
  metricsList: EngagementMetrics[];
  staffMap: Map<string, Staff>;
  selectedEngagementId: string | null;
  highlightedClause: string | null;
  highlightedQuote: string | null;
  onSelectEngagement: (engagementId: string | null) => void;
  onSetHighlight: (clause: string | null, quote: string | null) => void;
}

const CARD_TOP_ACCENTS = [
  '#0E1A3A',
  '#14A39A',
  '#F4A51C',
  '#2563EB',
  '#0E1A3A',
  '#14A39A',
];

function renderHighlightedBody(body: string, quote: string | null) {
  if (!quote || quote.trim().length < 8) return body;
  const idx = body.toLowerCase().indexOf(quote.toLowerCase());
  if (idx === -1) return body;
  const before = body.slice(0, idx);
  const match = body.slice(idx, idx + quote.length);
  const after = body.slice(idx + quote.length);
  return (
    <>
      {before}
      <mark className="bg-[#FFF4DC] text-[#0E1A3A] px-1 rounded font-medium">
        {match}
      </mark>
      {after}
    </>
  );
}

export const EngagementsView: React.FC<EngagementsViewProps> = ({
  metricsList,
  staffMap,
  selectedEngagementId,
  highlightedClause,
  highlightedQuote,
  onSelectEngagement,
  onSetHighlight,
}) => {
  const [drawerTab, setDrawerTab] = useState<'letter' | 'entries'>('letter');

  const activeMetrics =
    metricsList.find(
      (m) => m.engagement.engagement_id === selectedEngagementId
    ) ?? null;

  useEffect(() => {
    if (!activeMetrics) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSelectEngagement(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeMetrics, onSelectEngagement]);

  useEffect(() => {
    if (selectedEngagementId) {
      setDrawerTab('letter');
    }
  }, [selectedEngagementId]);

  return (
    <div className="space-y-6">
      {/* Portfolio Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {metricsList.map((m, idx) => {
          const eng = m.engagement;
          const partner = staffMap.get(eng.partner_id);
          const manager = staffMap.get(eng.manager_id);
          const accent = CARD_TOP_ACCENTS[idx % CARD_TOP_ACCENTS.length];
          const clampedBurn = Math.min(100, m.burnPercent);
          const realizationGood = m.feeRealizationPercent >= 90;

          return (
            <article
              key={eng.engagement_id}
              className="rounded-2xl bg-white border border-slate-200 hover:border-[#0E1A3A]/40 overflow-hidden flex flex-col justify-between transition-all"
            >
              {/* Color-coded top bar */}
              <div className="h-2 w-full" style={{ backgroundColor: accent }} />

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
                    <span>
                      {eng.engagement_type} · {eng.financial_year}
                    </span>
                    <span className="tabular-nums font-semibold text-slate-600">
                      {eng.city}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#0E1A3A] mt-2 leading-snug">
                    {eng.client_name}
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {partner?.name ?? eng.partner_id} (Partner) ·{' '}
                    {manager?.name ?? eng.manager_id}
                  </p>

                  {/* Key numbers grid */}
                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#F4F7FB] p-3.5">
                    <div>
                      <div className="text-[11px] text-slate-500">
                        Agreed fee
                      </div>
                      <div className="font-display text-base font-bold text-[#0E1A3A] tabular-nums mt-0.5">
                        {formatINRCompact(eng.agreed_fee_inr)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">
                        Realization
                      </div>
                      <div
                        className={`font-display text-base font-bold tabular-nums mt-0.5 ${
                          realizationGood ? 'text-[#0B6E68]' : 'text-[#8F5700]'
                        }`}
                      >
                        {m.feeRealizationPercent.toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  {/* Budget burn bar */}
                  <div className="mt-4">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-600 tabular-nums">
                        {formatHours(m.totalHours)} / {formatHours(eng.budget_hours)} hrs
                      </span>
                      <span className="font-semibold text-[#0E1A3A] tabular-nums">
                        {m.burnPercent.toFixed(0)}% burned
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${clampedBurn}%`,
                          backgroundColor:
                            m.burnPercent >= 92
                              ? '#DC2626'
                              : m.burnPercent >= 80
                                ? '#F4A51C'
                                : '#14A39A',
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 tabular-nums">
                    <span>
                      Recoverable{' '}
                      <strong className="text-[#8F5700]">
                        {formatINRCompact(m.recoverableFeeInr)}
                      </strong>
                    </span>
                    <span>·</span>
                    <span>
                      Not permitted{' '}
                      <strong
                        className={
                          m.nonPermittedExposureInr > 0
                            ? 'text-[#B91C1C]'
                            : 'text-slate-500'
                        }
                      >
                        {formatINRCompact(m.nonPermittedExposureInr)}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {m.entries.length} entries this week · {m.pendingCount} pending
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectEngagement(eng.engagement_id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E1A3A] hover:bg-[#162650] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Inspect letter
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive Engagement Letter Slide-Over Drawer */}
      {activeMetrics && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeMetrics.engagement.client_name} engagement letter`}
        >
          <div
            className="fixed inset-0 bg-[#0E1A3A]/50 backdrop-blur-[1px]"
            onClick={() => onSelectEngagement(null)}
            aria-hidden="true"
          />

          <div className="relative z-10 w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            {/* Drawer Header */}
            <div className="bg-[#0E1A3A] text-white px-6 py-5 flex items-start justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[#14A39A]">
                  {activeMetrics.engagement.engagement_id} ·{' '}
                  {activeMetrics.engagement.financial_year} · Signed{' '}
                  {activeMetrics.engagement.letter_date}
                </div>
                <h2 className="font-display text-xl font-bold mt-1 leading-tight">
                  {activeMetrics.engagement.client_name}
                </h2>
                <div className="text-xs text-slate-300 mt-1 tabular-nums">
                  {activeMetrics.engagement.engagement_type} · CIN:{' '}
                  {activeMetrics.engagement.cin}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectEngagement(null)}
                className="p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer shrink-0"
                aria-label="Close drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Summary Strip */}
            <div className="px-6 py-3.5 bg-[#F4F7FB] border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0 text-xs">
              <div>
                <div className="text-slate-500 text-[11px]">Agreed fee</div>
                <div className="font-display font-bold text-[#0E1A3A] tabular-nums">
                  {formatINR(activeMetrics.engagement.agreed_fee_inr)}
                </div>
              </div>
              <div>
                <div className="text-slate-500 text-[11px]">Total hours</div>
                <div className="font-display font-bold text-[#0E1A3A] tabular-nums">
                  {formatHours(activeMetrics.totalHours)} /{' '}
                  {formatHours(activeMetrics.engagement.budget_hours)}
                </div>
              </div>
              <div>
                <div className="text-slate-500 text-[11px]">Recoverable</div>
                <div className="font-display font-bold text-[#8F5700] tabular-nums">
                  {formatINRCompact(activeMetrics.recoverableFeeInr)}
                </div>
              </div>
              <div>
                <div className="text-slate-500 text-[11px]">Realization</div>
                <div className="font-display font-bold text-[#0B6E68] tabular-nums">
                  {activeMetrics.feeRealizationPercent.toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Drawer Segmented Tabs */}
            <div className="px-6 py-3 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100">
                <button
                  type="button"
                  onClick={() => setDrawerTab('letter')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    drawerTab === 'letter'
                      ? 'bg-white text-[#0E1A3A] shadow-sm'
                      : 'text-slate-600 hover:text-[#0E1A3A]'
                  }`}
                >
                  Engagement letter
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('entries')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    drawerTab === 'entries'
                      ? 'bg-white text-[#0E1A3A] shadow-sm'
                      : 'text-slate-600 hover:text-[#0E1A3A]'
                  }`}
                >
                  Linked time entries ({activeMetrics.entries.length})
                </button>
              </div>
              {highlightedClause && (
                <button
                  type="button"
                  onClick={() => onSetHighlight(null, null)}
                  className="text-[11px] font-semibold text-slate-500 hover:text-[#0E1A3A] cursor-pointer whitespace-nowrap"
                >
                  Clear Clause {highlightedClause} highlight
                </button>
              )}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {drawerTab === 'letter' ? (
                <>
                  <p className="text-xs text-slate-500">
                    Clauses referenced by flagged timesheets are highlighted. Select any linked entry to pinpoint its exact verbatim quote.
                  </p>
                  {parseLetterClauses(activeMetrics.engagement.letter_text).map(
                    (clause) => {
                      const referencedEntries = activeMetrics.entries.filter(
                        (e) => e.clause === clause.clauseNo
                      );
                      const isHighlighted =
                        highlightedClause === clause.clauseNo;

                      return (
                        <div
                          key={clause.clauseNo || clause.raw.slice(0, 20)}
                          className={`rounded-xl border p-4 transition-colors ${
                            isHighlighted
                              ? 'border-[#F4A51C] bg-[#FFF4DC]/30'
                              : referencedEntries.length > 0
                                ? 'border-slate-200 bg-white'
                                : 'border-slate-100 bg-slate-50/50'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display text-sm font-bold text-[#0E1A3A]">
                              {clause.clauseNo ? `${clause.clauseNo} ` : ''}
                              {clause.heading || 'Clause'}
                            </h3>
                            {referencedEntries.length > 0 && (
                              <span className="text-[11px] font-semibold text-[#0B6E68] tabular-nums">
                                {referencedEntries.length} linked{' '}
                                {referencedEntries.length === 1
                                  ? 'entry'
                                  : 'entries'}
                              </span>
                            )}
                          </div>
                          <p className="mt-2 text-xs text-slate-700 leading-relaxed">
                            {renderHighlightedBody(
                              clause.body,
                              isHighlighted ? highlightedQuote : null
                            )}
                          </p>
                        </div>
                      );
                    }
                  )}
                </>
              ) : (
                <div className="space-y-3">
                  {activeMetrics.entries.map((entry) => {
                    const st = staffMap.get(entry.employee_id);
                    const cost = entry.hours * (st?.rate_inr_per_hour ?? 0);
                    return (
                      <div
                        key={entry.entry_id}
                        className="rounded-xl border border-slate-200 p-4 bg-white"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <OutcomePill outcome={entry.outcome} />
                            <ReviewStatusPill status={entry.review_status} />
                          </div>
                          <span className="font-display text-sm font-bold text-[#0E1A3A] tabular-nums">
                            {formatINR(cost)} · {formatHours(entry.hours)}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[#0E1A3A] mt-2">
                          {entry.description}
                        </p>
                        <div className="text-[11px] text-slate-500 mt-1">
                          {st?.name ?? entry.employee_id} ·{' '}
                          {formatDateShort(entry.date)} · Clause {entry.clause}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onSetHighlight(entry.clause, entry.quote);
                            setDrawerTab('letter');
                          }}
                          className="mt-2.5 text-[11px] font-semibold text-[#0B6E68] hover:underline cursor-pointer"
                        >
                          Highlight Clause {entry.clause} in letter
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
