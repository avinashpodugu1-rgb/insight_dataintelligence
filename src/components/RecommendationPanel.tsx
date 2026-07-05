import React from "react";
import { ShieldAlert, CheckCircle, Clock, Zap, ArrowUpRight, TrendingUp, Sparkles, Check } from "lucide-react";
import { motion } from "motion/react";

interface Recommendation {
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  action: string;
  impactDescription: string;
  timeframe: string;
}

interface Anomaly {
  id: string;
  date: string;
  reason: string;
  severity: "critical" | "warning";
}

interface RecommendationPanelProps {
  recommendations: Recommendation[];
  anomalies: Anomaly[];
}

export default function RecommendationPanel({ recommendations, anomalies }: RecommendationPanelProps) {
  // Simple helper for priority badge colors
  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case "CRITICAL":
        return "bg-rose-500/10 text-rose-400 border border-rose-500/20";
      case "HIGH":
        return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
      case "MEDIUM":
        return "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20";
      default:
        return "bg-slate-500/10 text-slate-400 border border-slate-500/20";
    }
  };

  return (
    <div id="recommendation-panel" className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between h-full">
      <div className="absolute top-0 right-0 w-60 h-60 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />

      <div>
        {/* Core Header */}
        <div className="flex items-center gap-2.5 mb-6 border-b border-slate-800 pb-4 relative z-10">
          <div className="p-2 bg-gradient-to-tr from-amber-500 to-rose-500 rounded-xl text-white">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-white tracking-tight flex items-center gap-1.5">
              Prescriptive Recommendations
              <span className="bg-amber-500/15 text-amber-400 text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded border border-amber-500/20">
                Decision Hub
              </span>
            </h4>
            <p className="text-slate-400 text-xs">AI prioritized action logs backed by cuDF anomaly filters</p>
          </div>
        </div>

        {/* Real-Time Detected Anomalies Alarm List */}
        {anomalies && anomalies.length > 0 && (
          <div className="mb-6 relative z-10 bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
            <h5 className="text-[11px] font-bold text-rose-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
              Active System Anomaly Warnings ({anomalies.length})
            </h5>
            <div className="space-y-2 max-h-32 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-850">
              {anomalies.map((anom) => (
                <div
                  key={anom.id}
                  className="bg-rose-500/5 border border-rose-500/10 p-3 rounded-xl flex items-start gap-2.5 text-left"
                >
                  <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <div className="text-slate-200 font-semibold">{anom.reason}</div>
                    <div className="text-slate-500 text-[10px] font-mono mt-0.5">ID: {anom.id} | Timestamp: {anom.date}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Priority Suggestions list */}
        <div className="space-y-4 relative z-10">
          <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
            <Zap className="w-4 h-4 text-cyan-400" /> Priorities Action Plan
          </h5>

          {recommendations && recommendations.length > 0 ? (
            <div className="space-y-3">
              {recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950/40 hover:bg-slate-950/60 transition-all border border-slate-800/80 p-4 rounded-xl flex items-start gap-3 text-left relative"
                >
                  <div className="mt-0.5">
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-md ${getPriorityStyle(rec.priority)}`}>
                      {rec.priority}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h6 className="text-xs font-bold text-white mb-1 flex items-center justify-between">
                      {rec.action}
                    </h6>
                    <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{rec.impactDescription}</p>
                    
                    <div className="flex items-center gap-4 mt-2 text-[10px] font-mono text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        Target: {rec.timeframe}
                      </span>
                      <span className="flex items-center gap-1 text-emerald-400">
                        <Check className="w-3 h-3 text-emerald-400" />
                        Business Yield: Approved
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-slate-500 text-xs italic">Awaiting AI recommendation analysis...</div>
          )}
        </div>
      </div>

      {/* Decision speedup confidence metric */}
      <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs font-mono relative z-10">
        <span className="text-slate-500 flex items-center gap-1">
          <CheckCircle className="w-4 h-4 text-emerald-400" /> Decision Confidence:
        </span>
        <span className="text-emerald-400 font-bold">94% (GPU Validated)</span>
      </div>
    </div>
  );
}
