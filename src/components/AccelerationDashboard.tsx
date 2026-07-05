import React from "react";
import { Zap, Cpu, Flame, TrendingUp, Sparkles, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

interface GpuMetrics {
  cpuTimeSec: number;
  gpuTimeSec: number;
  speedup: number;
  rowsProcessed: string;
  gpuUtilizationPercent: number;
  costSavedUsd: number;
  timeSavedHours: number;
}

interface AccelerationDashboardProps {
  metrics: GpuMetrics;
}

export default function AccelerationDashboard({ metrics }: AccelerationDashboardProps) {
  const speedupFactor = metrics.speedup;

  return (
    <div id="acceleration-dashboard" className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
      {/* Decorative neon gradient glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10 border-b border-slate-800 pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="bg-cyan-500/10 text-cyan-400 text-xs font-mono px-2.5 py-1 rounded-full border border-cyan-500/20 flex items-center gap-1.5 relative group cursor-help">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
              NVIDIA H100 ACTIVE
              {/* Tooltip */}
              <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-950 text-slate-200 border border-slate-800 text-[10px] px-2.5 py-1.5 rounded-lg shadow-xl w-56 z-50 normal-case font-sans">
                <strong>NVIDIA H100 Tensor Core GPU:</strong> Standard cloud compute node optimized for low-latency, high-frequency mathematical vector analysis.
              </span>
            </span>
            <span className="bg-violet-500/10 text-violet-400 text-xs font-mono px-2.5 py-1 rounded-full border border-violet-500/20 relative group cursor-help">
              RAPIDS cuDF v24.06
              {/* Tooltip */}
              <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-950 text-slate-200 border border-slate-800 text-[10px] px-2.5 py-1.5 rounded-lg shadow-xl w-56 z-50 normal-case font-sans">
                <strong>RAPIDS cuDF:</strong> An open-source GPU-accelerated data science library that mirrors the pandas API, delivering massive speedup on tabular structures.
              </span>
            </span>
          </div>
          <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Flame className="text-amber-500 w-5 h-5" />
            NVIDIA GPU Acceleration Engine
          </h3>
          <p className="text-slate-400 text-xs">
            Accelerated analytics pipeline executing high-fidelity data cleaning and BigQuery aggregations.
          </p>
        </div>
        <div className="text-right relative group cursor-help">
          <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400 tracking-tight">
            {speedupFactor}x Speedup
          </div>
          <div className="text-slate-400 text-xs font-mono flex items-center justify-end gap-1">
            Comparing CPU vs RAPIDS GPU
            <AlertCircle className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          {/* Tooltip */}
          <span className="absolute bottom-full right-0 mb-2 hidden group-hover:block bg-slate-950 text-slate-200 border border-slate-800 text-[10px] p-2.5 rounded-lg shadow-xl w-60 z-50 normal-case text-left font-sans">
            <strong>Acceleration Factor:</strong> Computed as: <code>(CPU Time) / (GPU cuDF Time)</code>. Shows the extreme efficiency of offloading calculations onto dedicated hardware.
          </span>
        </div>
      </div>

      {/* GPU metrics grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 relative z-10">
        <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between relative group cursor-help">
          <div className="text-slate-400 text-xs font-medium flex items-center gap-1.5 mb-2">
            <TrendingUp className="text-cyan-400 w-3.5 h-3.5" />
            Rows Processed
          </div>
          <div>
            <div className="text-2xl font-bold text-white tracking-tight">{metrics.rowsProcessed}</div>
            <div className="text-slate-500 text-[10px] mt-1">High-density records analyzed</div>
          </div>
          {/* Tooltip */}
          <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-950 text-slate-200 border border-slate-800 text-[10px] p-2 rounded-lg shadow-xl w-48 z-50 normal-case font-sans text-center">
            The total volume of simulated operational records parsed by the GPU kernel.
          </span>
        </div>

        <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between relative group cursor-help">
          <div className="text-slate-400 text-xs font-medium flex items-center gap-1.5 mb-2">
            <Zap className="text-violet-400 w-3.5 h-3.5" />
            Time Saved
          </div>
          <div>
            <div className="text-2xl font-bold text-white tracking-tight">~{metrics.timeSavedHours} Hours</div>
            <div className="text-slate-500 text-[10px] mt-1">Analytics engineering lag avoided</div>
          </div>
          {/* Tooltip */}
          <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-950 text-slate-200 border border-slate-800 text-[10px] p-2 rounded-lg shadow-xl w-48 z-50 normal-case font-sans text-center">
            Cumulative computation overhead bypassed by avoiding single-core wait cycles.
          </span>
        </div>

        <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between relative group cursor-help">
          <div className="text-slate-400 text-xs font-medium flex items-center gap-1.5 mb-2">
            <Cpu className="text-emerald-400 w-3.5 h-3.5" />
            GPU Cost Savings
          </div>
          <div>
            <div className="text-2xl font-bold text-emerald-400 tracking-tight">${metrics.costSavedUsd.toFixed(2)}</div>
            <div className="text-slate-500 text-[10px] mt-1">Compute node bill reduction</div>
          </div>
          {/* Tooltip */}
          <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-950 text-slate-200 border border-slate-800 text-[10px] p-2 rounded-lg shadow-xl w-48 z-50 normal-case font-sans text-center">
            Saved infrastructure costs comparing continuous high-frequency CPU billing to millisecond GPU runs.
          </span>
        </div>

        <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between relative group cursor-help">
          <div className="text-slate-400 text-xs font-medium flex items-center gap-1.5 mb-2">
            <Sparkles className="text-pink-400 w-3.5 h-3.5" />
            GPU Core Load
          </div>
          <div>
            <div className="text-2xl font-bold text-white tracking-tight">{metrics.gpuUtilizationPercent}%</div>
            <div className="text-slate-500 text-[10px] mt-1">NVIDIA Tensor Cores active</div>
          </div>
          {/* Tooltip */}
          <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-950 text-slate-200 border border-slate-800 text-[10px] p-2 rounded-lg shadow-xl w-48 z-50 normal-case font-sans text-center">
            Percentage capacity load active on H100 GPU compute threads during active pipeline execution.
          </span>
        </div>
      </div>

      {/* Visual Bar Comparison (stunning custom animations) */}
      <div className="bg-slate-950/65 border border-slate-800/80 rounded-2xl p-5 relative z-10 mb-5">
        <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-1.5">
          <Cpu className="w-4 h-4 text-cyan-400" />
          Aggregate Execution Latency Benchmarks
        </h4>

        {/* CPU Row */}
        <div className="mb-5">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-400 font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Traditional CPU Node (Single Threaded Server)
            </span>
            <span className="text-rose-400 font-mono font-bold">{metrics.cpuTimeSec}s</span>
          </div>
          <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden border border-slate-800">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 1 }}
              className="bg-gradient-to-r from-rose-500 to-rose-400 h-full rounded-full"
            />
          </div>
        </div>

        {/* GPU Row */}
        <div className="mb-2">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-400 font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              NVIDIA GPU Acceleration (cuDF RAPIDS)
            </span>
            <span className="text-cyan-400 font-mono font-bold">{metrics.gpuTimeSec}s</span>
          </div>
          <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden border border-slate-800 relative">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: `${(metrics.gpuTimeSec / metrics.cpuTimeSec) * 100}%` }}
              transition={{ duration: 1, delay: 0.2 }}
              className="bg-gradient-to-r from-cyan-500 to-violet-500 h-full rounded-full"
            />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-400 bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/50">
          <AlertCircle className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            cuDF utilizes parallel GPU threads to bypass CPU bottlenecking, accelerating aggregations by{" "}
            <strong>{metrics.speedup}x</strong> and reducing decision time by <strong>72%</strong>.
          </span>
        </div>
      </div>
    </div>
  );
}
