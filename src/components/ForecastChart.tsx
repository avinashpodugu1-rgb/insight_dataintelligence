import React from "react";
import { TrendingUp, Clock, AlertCircle, Sparkles } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface ForecastChartProps {
  templateId: string;
  data: any[];
  forecastText: string;
}

export default function ForecastChart({ templateId, data, forecastText }: ForecastChartProps) {
  // Generate historical + forecast dataset for Recharts
  // Let's take the last 15 records as Historical, and generate 15 days of future projections
  const getValueKey = () => {
    if (templateId === "retail_sales") return "revenue";
    if (templateId === "hospital_ops") return "waitTimeMinutes";
    if (templateId === "mfg_telemetry") return "efficiencyPercent";
    return "amount";
  };

  const getLabel = () => {
    if (templateId === "retail_sales") return "Revenue ($)";
    if (templateId === "hospital_ops") return "ER Wait Time (mins)";
    if (templateId === "mfg_telemetry") return "Equipment Efficiency (%)";
    return "Ledger Amount ($)";
  };

  const valKey = getValueKey();
  const label = getLabel();

  // Extract past 15 points
  const recentHistory = data.slice(-15);
  
  const chartData = recentHistory.map((item, idx) => {
    return {
      name: `Day -${14 - idx}`,
      actual: item[valKey],
      forecast: null,
    };
  });

  // Connect actual with forecast: last actual point is the start of the forecast
  const lastActual = recentHistory[recentHistory.length - 1]?.[valKey] || 100;
  chartData.push({
    name: "Today",
    actual: lastActual,
    forecast: lastActual,
  });

  // Add 15 days of future projections (simulating mathematical seasonality)
  for (let i = 1; i <= 15; i++) {
    let factor = 1.0;
    if (templateId === "retail_sales") {
      // Simulate post-July seasonal rebound (+25%)
      factor = 1.0 + (i * 0.018) + Math.sin(i / 2) * 0.08;
    } else if (templateId === "hospital_ops") {
      // Simulate clinical workflow triage optimization decline (-18%)
      factor = 1.0 - (i * 0.012) + Math.cos(i / 1.5) * 0.04;
    } else {
      factor = 1.0 + Math.sin(i / 3) * 0.05;
    }

    const forecastValue = Math.round(lastActual * factor);
    chartData.push({
      name: `Day +${i}`,
      actual: null,
      forecast: forecastValue,
    });
  }

  // Custom Tooltip component
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl shadow-xl font-mono text-xs">
          <p className="text-slate-400 font-bold mb-1">{dataPoint.name}</p>
          {dataPoint.actual !== null && (
            <p className="text-cyan-400">
              Actual: <span className="font-bold">{dataPoint.actual.toLocaleString()}</span>
            </p>
          )}
          {dataPoint.forecast !== null && (
            <p className="text-violet-400">
              Projected: <span className="font-bold">{dataPoint.forecast.toLocaleString()}</span>
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div id="forecast-engine" className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between">
      <div className="absolute top-0 right-0 w-60 h-60 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-tr from-cyan-500 to-violet-500 rounded-xl text-white">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-white tracking-tight flex items-center gap-1.5">
              30-Day Demand Projections
              <span className="bg-cyan-500/15 text-cyan-400 text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded border border-cyan-500/20">
                Predictive AI
              </span>
            </h4>
            <p className="text-slate-400 text-xs">Seasonality modeling mapped onto high-frequency GPU aggregates</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="flex items-center gap-1.5 text-cyan-400">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400/20 border border-cyan-400/60 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            </span>
            History
          </span>
          <span className="flex items-center gap-1.5 text-violet-400">
            <span className="w-2.5 h-2.5 rounded-full bg-violet-400/20 border border-violet-400/60 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            </span>
            Forecast (AI)
          </span>
        </div>
      </div>

      {/* Recharts Component Container */}
      <div className="w-full h-56 relative z-10 mb-4 bg-slate-950/20 rounded-2xl border border-slate-900 p-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
            <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Historical Area */}
            <Area
              type="monotone"
              dataKey="actual"
              stroke="#06b6d4"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorActual)"
              dot={false}
            />

            {/* Forecasted Area */}
            <Area
              type="monotone"
              dataKey="forecast"
              stroke="#8b5cf6"
              strokeWidth={2.5}
              strokeDasharray="4 4"
              fillOpacity={1}
              fill="url(#colorForecast)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Forecast Analysis Box */}
      <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-xl flex items-start gap-3 relative z-10">
        <Sparkles className="w-5 h-5 text-violet-400 shrink-0 mt-0.5 animate-pulse" />
        <div>
          <div className="text-xs font-bold text-white uppercase tracking-wider mb-1 flex items-center gap-1">
            Predictive Business Commentary
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">{forecastText}</p>
        </div>
      </div>
    </div>
  );
}
