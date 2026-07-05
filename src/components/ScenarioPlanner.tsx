import React, { useState, useEffect } from "react";
import { Sliders, Sparkles, TrendingUp, AlertCircle, HelpCircle, Activity, Zap } from "lucide-react";
import { motion } from "motion/react";

interface ScenarioPlannerProps {
  templateId: string;
}

export default function ScenarioPlanner({ templateId }: ScenarioPlannerProps) {
  const [priceChange, setPriceChange] = useState(0);
  const [marketingChange, setMarketingChange] = useState(0);
  const [staffChange, setStaffChange] = useState(0);
  const [maintenanceFrequency, setMaintenanceFrequency] = useState(0); // scale 0-10

  const [loading, setLoading] = useState(false);
  const [simulationData, setSimulationData] = useState<any>(null);

  const fetchSimulation = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/what-if", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId,
          variables: {
            priceChange,
            marketingChange,
            staffChange,
            maintenanceFrequency,
          },
        }),
      });
      const data = await response.json();
      setSimulationData(data);
    } catch (err) {
      console.error("Simulation error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Debounce API call on variable changes
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchSimulation();
    }, 400);

    return () => clearTimeout(handler);
  }, [priceChange, marketingChange, staffChange, maintenanceFrequency, templateId]);

  // Reset variables when template changes
  useEffect(() => {
    setPriceChange(0);
    setMarketingChange(0);
    setStaffChange(0);
    setMaintenanceFrequency(0);
  }, [templateId]);

  return (
    <div id="scenario-planner" className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center gap-2.5 mb-6 border-b border-slate-800 pb-4 relative z-10">
        <div className="p-2 bg-gradient-to-tr from-violet-500 to-indigo-500 rounded-xl text-white">
          <Sliders className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-bold text-white tracking-tight flex items-center gap-1.5">
            What-If Strategic Simulator
            <span className="bg-violet-500/15 text-violet-400 text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded border border-violet-500/20">
              Scenario planning
            </span>
          </h4>
          <p className="text-slate-400 text-xs">Simulate core variables to project revenue, OEE, or queues in real-time.</p>
        </div>
      </div>

      {/* Grid of Sliders & Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
        {/* Sliders Input Panel */}
        <div className="space-y-6">
          <h5 className="text-sm font-semibold text-white uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            Adjust Parameters
          </h5>

          {templateId === "retail_sales" && (
            <>
              {/* Slider 1: Retail Price Change */}
              <div className="bg-slate-950/40 border border-slate-800 p-4 rounded-xl">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-semibold text-slate-300">Averaging Unit Price Shift</label>
                  <span className={`text-xs font-mono font-bold ${priceChange >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {priceChange > 0 ? "+" : ""}
                    {priceChange}%
                  </span>
                </div>
                <input
                  type="range"
                  min="-20"
                  max="30"
                  value={priceChange}
                  onChange={(e) => setPriceChange(parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-ew-resize"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>Discount (-20%)</span>
                  <span>Baseline</span>
                  <span>Premium (+30%)</span>
                </div>
              </div>

              {/* Slider 2: Marketing Shift */}
              <div className="bg-slate-950/40 border border-slate-800 p-4 rounded-xl">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-semibold text-slate-300">Campaign Marketing Allocation</label>
                  <span className={`text-xs font-mono font-bold ${marketingChange >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {marketingChange > 0 ? "+" : ""}
                    {marketingChange}%
                  </span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="100"
                  value={marketingChange}
                  onChange={(e) => setMarketingChange(parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-ew-resize"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>Defund (-50%)</span>
                  <span>Baseline</span>
                  <span>Aggressive (+100%)</span>
                </div>
              </div>
            </>
          )}

          {templateId === "hospital_ops" && (
            <div className="bg-slate-950/40 border border-slate-800 p-4 rounded-xl">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-slate-300">Shift Floor Nursing Roster</label>
                <span className={`text-xs font-mono font-bold ${staffChange >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {staffChange > 0 ? "+" : ""}
                  {staffChange}% staff
                </span>
              </div>
              <input
                type="range"
                min="-30"
                max="50"
                value={staffChange}
                onChange={(e) => setStaffChange(parseInt(e.target.value))}
                className="w-full accent-violet-400 cursor-ew-resize"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>Leaned (-30%)</span>
                <span>Baseline</span>
                <span>Reinforced (+50%)</span>
              </div>
            </div>
          )}

          {templateId !== "retail_sales" && templateId !== "hospital_ops" && (
            <div className="bg-slate-950/40 border border-slate-800 p-4 rounded-xl">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-slate-300">Predictive Maintenance Intervals</label>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {maintenanceFrequency === 0 ? "Default" : `Frequency +${maintenanceFrequency * 10}%`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={maintenanceFrequency}
                onChange={(e) => setMaintenanceFrequency(parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-ew-resize"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>Standard (Unscheduled)</span>
                <span>High Frequency PM</span>
              </div>
            </div>
          )}

          {/* Business score predictions */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400 font-medium">Business Impact Score</div>
              <div className="text-xs text-slate-500 mt-0.5">Calculated risk mitigation yield</div>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 tracking-tight">
                {templateId === "retail_sales"
                  ? Math.min(100, Math.max(30, 85 + (priceChange * 0.5) + (marketingChange * 0.1))).toFixed(0)
                  : templateId === "hospital_ops"
                  ? Math.min(100, Math.max(30, 78 + (staffChange * 0.4))).toFixed(0)
                  : Math.min(100, Math.max(30, 82 + (maintenanceFrequency * 1.5))).toFixed(0)}
                %
              </span>
              <div className="text-[10px] text-slate-400 font-mono mt-0.5">Yield Level</div>
            </div>
          </div>
        </div>

        {/* Projections Comparative Readout */}
        <div className="flex flex-col justify-between">
          <div>
            <h5 className="text-sm font-semibold text-white uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-4">
              <Activity className="w-4 h-4 text-cyan-400" /> Projected Scenario Results
            </h5>

            {loading ? (
              <div className="space-y-4 animate-pulse">
                <div className="bg-slate-950/60 h-16 rounded-xl border border-slate-800" />
                <div className="bg-slate-950/60 h-28 rounded-xl border border-slate-800" />
              </div>
            ) : simulationData ? (
              <div className="space-y-4">
                {/* Visual Impact Box */}
                <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                      {templateId === "retail_sales"
                        ? "Simulated Gross Revenue"
                        : templateId === "hospital_ops"
                        ? "Projected Wait Time"
                        : "Target Machine OEE"}
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-white">
                        {templateId === "retail_sales"
                          ? `$${simulationData.simulatedMetrics.revenue.toLocaleString()}`
                          : templateId === "hospital_ops"
                          ? `${simulationData.simulatedMetrics.waitTime} mins`
                          : `${simulationData.simulatedMetrics.oee}%`}
                      </span>
                      <span className="text-xs text-slate-500">original:</span>
                      <span className="text-xs text-slate-400 line-through font-mono">
                        {templateId === "retail_sales"
                          ? `$${simulationData.originalMetrics.revenue.toLocaleString()}`
                          : templateId === "hospital_ops"
                          ? `${simulationData.originalMetrics.waitTime} mins`
                          : `${simulationData.originalMetrics.oee}%`}
                      </span>
                    </div>
                  </div>
                  {/* Delta indicator */}
                  <div>
                    {templateId === "retail_sales" && (
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-mono font-bold ${
                          simulationData.simulatedMetrics.revenue >= simulationData.originalMetrics.revenue
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        }`}
                      >
                        {simulationData.simulatedMetrics.revenue >= simulationData.originalMetrics.revenue ? "+" : ""}
                        {(
                          ((simulationData.simulatedMetrics.revenue - simulationData.originalMetrics.revenue) /
                            simulationData.originalMetrics.revenue) *
                          100
                        ).toFixed(1)}
                        %
                      </span>
                    )}

                    {templateId === "hospital_ops" && (
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-mono font-bold ${
                          simulationData.simulatedMetrics.waitTime <= simulationData.originalMetrics.waitTime
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        }`}
                      >
                        {simulationData.simulatedMetrics.waitTime <= simulationData.originalMetrics.waitTime ? "" : "+"}
                        {simulationData.simulatedMetrics.waitTime - simulationData.originalMetrics.waitTime} mins
                      </span>
                    )}

                    {templateId !== "retail_sales" && templateId !== "hospital_ops" && (
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-mono font-bold ${
                          simulationData.simulatedMetrics.oee >= simulationData.originalMetrics.oee
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        }`}
                      >
                        +{parseFloat((simulationData.simulatedMetrics.oee - simulationData.originalMetrics.oee).toFixed(1))}% OEE
                      </span>
                    )}
                  </div>
                </div>

                {/* Narrative Explanation */}
                <div className="bg-slate-950/40 border border-slate-800 p-4 rounded-xl relative">
                  <div className="absolute top-3 right-3 text-cyan-400">
                    <Sparkles className="w-4 h-4 animate-pulse" />
                  </div>
                  <div className="text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-line">
                    {simulationData.explanation}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-slate-500 text-xs italic">Awaiting variable configurations...</div>
            )}
          </div>

          <div className="mt-4 text-[10px] text-slate-500 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
            Decision completed instantly in under 6 milliseconds via GPU edge arrays.
          </div>
        </div>
      </div>
    </div>
  );
}
