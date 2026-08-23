import React from 'react';
import { Sparkles, Lightbulb, PieChart, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { AIAnalysisReport } from '../../types';

interface AIInsightsCardProps {
  report: AIAnalysisReport | null;
  onRefreshAnalysis: () => void;
  onGeneratePlan: () => void;
}

export const AIInsightsCard: React.FC<AIInsightsCardProps> = ({
  report,
  onRefreshAnalysis,
  onGeneratePlan
}) => {
  if (!report) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-center space-x-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-50 text-indigo-600">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">AI Workload & Strategy Analysis</h2>
            <p className="text-xs text-slate-500">Automated diagnostic based on deadlines and difficulty ratings</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRefreshAnalysis}
          className="text-xs font-medium text-slate-600 hover:text-indigo-600 focus:outline-none"
        >
          Re-analyze
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Key Strategy & Insights */}
        <div>
          <div className="rounded-lg bg-indigo-50/50 p-4 border border-indigo-100 mb-4">
            <div className="flex items-center space-x-2 text-xs font-semibold text-indigo-900 uppercase tracking-wider mb-1">
              <Lightbulb className="h-4 w-4 text-indigo-600" />
              <span>Recommended Strategy</span>
            </div>
            <p className="text-xs text-indigo-950 leading-relaxed font-medium">
              {report.studyStrategy}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Key Diagnostic Findings</h3>
            {report.insights.map((insight, idx) => (
              <div key={idx} className="flex items-start space-x-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span className="text-slate-400 mt-0.5">•</span>
                <span>{insight}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Workload by Subject Breakdown */}
        <div className="flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Pending Workload by Subject ({report.overallWorkloadHours} total hours)
            </h3>
            <div className="space-y-3">
              {report.subjectDistribution.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No pending topics found.</p>
              ) : (
                report.subjectDistribution.map((sub) => {
                  const percentage = report.overallWorkloadHours > 0
                    ? Math.round((sub.hours / report.overallWorkloadHours) * 100)
                    : 0;

                  return (
                    <div key={sub.subjectId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-800">{sub.subjectName}</span>
                        <span className="text-slate-500">{sub.hours}h ({sub.topicCount} topics)</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: sub.color || '#4f46e5'
                          }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">Ready to update your timeline?</span>
            <button
              type="button"
              onClick={onGeneratePlan}
              className="inline-flex items-center space-x-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 focus:outline-none"
            >
              <span>Generate New AI Plan</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
