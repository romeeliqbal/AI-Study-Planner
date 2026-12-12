import React from 'react';
import {
  Compass,
  RefreshCw,
  ArrowUpRight,
  AlertTriangle,
  CheckCircle2,
  Scale,
  Layers,
} from 'lucide-react';
import { AIAnalysisReport } from '../../types';
import { Button } from '../common/Button';

interface AIInsightsCardProps {
  report: AIAnalysisReport | null;
  onRefreshAnalysis: () => void;
  onGeneratePlan: () => void;
}

// Strip leading decorative emojis from diagnostic strings for a clean Swiss UI
const cleanInsightText = (text: string): string =>
  text.replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\s]+/u, '').trim();

const getInsightIcon = (text: string) => {
  if (text.includes('overdue') || text.includes('🚨')) {
    return <AlertTriangle className="h-3.5 w-3.5 text-status-danger flex-shrink-0 mt-0.5" />;
  }
  if (text.includes('deadline') || text.includes('⚠️')) {
    return <AlertTriangle className="h-3.5 w-3.5 text-status-warning flex-shrink-0 mt-0.5" />;
  }
  if (text.includes('exceeds') || text.includes('⚖️')) {
    return <Scale className="h-3.5 w-3.5 text-status-warning flex-shrink-0 mt-0.5" />;
  }
  if (text.includes('manageable') || text.includes('✅')) {
    return <CheckCircle2 className="h-3.5 w-3.5 text-status-success flex-shrink-0 mt-0.5" />;
  }
  return <Layers className="h-3.5 w-3.5 text-accent flex-shrink-0 mt-0.5" />;
};

export const AIInsightsCard: React.FC<AIInsightsCardProps> = ({
  report,
  onRefreshAnalysis,
  onGeneratePlan,
}) => {
  if (!report) return null;

  return (
    <div className="rounded-xl border border-line bg-surface shadow-card overflow-hidden flex flex-col">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-subtle text-accent">
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-sm font-semibold text-ink-primary">
              Workload & Strategy Diagnostic
            </h2>
            <p className="text-[11px] text-ink-secondary">
              Capacity vs. pending topic hours
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRefreshAnalysis}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-ink-secondary hover:bg-subtle hover:text-ink-primary transition-colors"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="p-5 space-y-5 flex-1">
        {/* Recommended Strategy */}
        <div className="rounded-lg bg-accent-soft border border-accent/15 p-3.5">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-accent mb-1">
            Recommended Strategy
          </span>
          <p className="text-xs font-medium text-ink-primary leading-relaxed">
            {report.studyStrategy}
          </p>
        </div>

        {/* Diagnostic Findings */}
        <div className="space-y-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
            Diagnostic Findings
          </h3>
          <div className="space-y-2">
            {report.insights.map((insight, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 rounded-lg border border-line bg-subtle/50 px-3 py-2.5 text-xs text-ink-primary leading-relaxed"
              >
                {getInsightIcon(insight)}
                <span>{cleanInsightText(insight)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Subject Workload Breakdown */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Pending Hours by Subject
            </h3>
            <span className="text-xs font-semibold text-ink-primary tabular-nums">
              {report.overallWorkloadHours}h total
            </span>
          </div>
          <div className="space-y-3">
            {report.subjectDistribution.length === 0 ? (
              <p className="text-xs text-ink-muted italic">No pending topics found.</p>
            ) : (
              report.subjectDistribution.map((sub) => {
                const percentage =
                  report.overallWorkloadHours > 0
                    ? Math.round((sub.hours / report.overallWorkloadHours) * 100)
                    : 0;

                return (
                  <div key={sub.subjectId} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink-primary flex items-center gap-2">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: sub.color || '#526B85' }}
                        />
                        {sub.subjectName}
                      </span>
                      <span className="text-ink-secondary tabular-nums">
                        {sub.hours}h · {sub.topicCount}{' '}
                        {sub.topicCount === 1 ? 'topic' : 'topics'}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: sub.color || '#526B85',
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-line bg-subtle/40 px-5 py-3 flex items-center justify-between">
        <span className="text-xs text-ink-secondary">Update your weekly plan</span>
        <Button type="button" variant="ghost" size="sm" onClick={onGeneratePlan}>
          <span>Generate Plan</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
};
