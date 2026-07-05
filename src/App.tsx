import React, { useState, useEffect, useRef } from "react";
import {
  DollarSign,
  Activity,
  TrendingUp,
  Clock,
  Users,
  Zap,
  Shield,
  ShieldAlert,
  CheckCircle,
  Download,
  Database,
  Upload,
  Bot,
  Sliders,
  Sparkles,
  Smile,
  Flame,
  ArrowUpRight,
  Columns,
  FileText,
  Settings,
  AlertCircle,
  Trash2,
  HelpCircle,
  Check,
} from "lucide-react";
import { motion } from "motion/react";

import AccelerationDashboard from "./components/AccelerationDashboard";
import AIAnalystChat from "./components/AIAnalystChat";
import ScenarioPlanner from "./components/ScenarioPlanner";
import ForecastChart from "./components/ForecastChart";
import RecommendationPanel from "./components/RecommendationPanel";
import ResumeAnalyzer from "./components/ResumeAnalyzer";
import RecentUploads, { UploadHistoryItem } from "./components/RecentUploads";

export default function App() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("retail_sales");
  const [currentTemplate, setCurrentTemplate] = useState<any>(null);
  const [customData, setCustomData] = useState<any[] | null>(null);

  // Recent Session Uploads history
  const [recentUploads, setRecentUploads] = useState<UploadHistoryItem[]>([]);
  const [activeUploadId, setActiveUploadId] = useState<string | null>(null);

  // App Pipeline Processing states
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [loading, setLoading] = useState(true);

  // Analysis Result states
  const [analysis, setAnalysis] = useState<any>(null);
  const [isSimulatedMode, setIsSimulatedMode] = useState(true);
  const [errorText, setErrorText] = useState("");

  // Report modal states
  const [showReportModal, setShowReportModal] = useState(false);

  // Drag and drop ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load available templates metadata on mount
  useEffect(() => {
    fetch("/api/templates")
      .then((res) => res.json())
      .then((data) => {
        setTemplates(data);
        // Start initial analysis for retail
        triggerAnalysis("retail_sales", null);
      })
      .catch((err) => {
        console.error("Error loading templates", err);
        setLoading(false);
      });
  }, []);

  // Main controller to execute CPU/GPU pipeline simulation and fetch Gemini analysis
  const triggerAnalysis = async (templateId: string, customRows: any[] | null) => {
    setIsProcessing(true);
    setProcessingStep(1); // Validation

    // Stagger pipeline steps visually to showcase processing
    setTimeout(() => {
      setProcessingStep(2); // BigQuery table ingestion
    }, 800);

    setTimeout(() => {
      setProcessingStep(3); // NVIDIA cuDF RAPIDS Acceleration
    }, 1600);

    setTimeout(() => {
      setProcessingStep(4); // Gemini AI executive summaries
    }, 2400);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId,
          customData: customRows,
        }),
      });
      const resData = await response.json();

      setTimeout(() => {
        setCurrentTemplate(resData.template);
        setAnalysis(resData.analysis);
        setIsSimulatedMode(resData.isSimulated);
        setIsProcessing(false);
        setLoading(false);
      }, 3200); // Complete pipeline simulation
    } catch (err: any) {
      console.error("Pipeline failure", err);
      setIsProcessing(false);
      setLoading(false);
      setErrorText("The pipeline encountered a parsing timeout. Please retry.");
    }
  };

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedTemplateId(val);
    if (val !== "custom_upload") {
      setCustomData(null);
      setActiveUploadId(null);
    }
    triggerAnalysis(val, val === "custom_upload" ? customData : null);
  };

  const handleSelectRecentUpload = (upload: UploadHistoryItem) => {
    setActiveUploadId(upload.id);
    setCustomData(upload.data);
    setSelectedTemplateId("custom_upload");
    triggerAnalysis("custom_upload", upload.data);
  };

  const handleRemoveRecentUpload = (id: string) => {
    setRecentUploads((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      if (activeUploadId === id) {
        setCustomData(null);
        setActiveUploadId(null);
        setSelectedTemplateId("retail_sales");
        triggerAnalysis("retail_sales", null);
      }
      return updated;
    });
  };

  // CSV Drag and drop / file upload parser
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      // Basic CSV Parser
      try {
        const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
        if (lines.length < 2) {
          alert("CSV must contain headers and at least one data record.");
          return;
        }

        const headers = lines[0].split(",").map((h) => h.replace(/['"]+/g, "").trim());
        const parsedRows = lines.slice(1).map((line) => {
          const values = line.split(",").map((v) => v.replace(/['"]+/g, "").trim());
          const obj: Record<string, any> = {};
          headers.forEach((header, idx) => {
            const val = values[idx];
            // Cast to number if applicable
            obj[header] = isNaN(Number(val)) ? val : Number(val);
          });
          return obj;
        });

        const newId = `${file.name}-${Date.now()}`;
        const newHistoryItem: UploadHistoryItem = {
          id: newId,
          filename: file.name,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          rowCount: parsedRows.length,
          data: parsedRows,
        };

        setRecentUploads((prev) => [newHistoryItem, ...prev]);
        setActiveUploadId(newId);
        setCustomData(parsedRows);
        setSelectedTemplateId("custom_upload");
        triggerAnalysis("custom_upload", parsedRows);
      } catch (err) {
        alert("Failed to parse CSV file. Ensure standard comma-separated alignment.");
      }
    };
    reader.readAsText(file);
  };

  const triggerUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-white">
      {/* Dynamic API Warning Bar */}
      {isSimulatedMode && !loading && (
        <div className="bg-gradient-to-r from-blue-900/60 via-indigo-950/80 to-blue-900/60 border-b border-indigo-500/20 px-4 py-2 text-center text-[11px] text-indigo-200 flex items-center justify-center gap-2 relative z-50">
          <AlertCircle className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            <strong>Simulation Mode Enabled:</strong> InsightFlow AI is running with full GPU pipeline visuals. To enable custom live Gemini AI analysis on your uploads, configure your <strong>GEMINI_API_KEY</strong> in <strong>Settings &gt; Secrets</strong>.
          </span>
        </div>
      )}

      {/* Main Glassmorphic Layout Header */}
      <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-xl border-b border-slate-900 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500 to-violet-600 rounded-2xl blur opacity-75" />
            <div className="relative bg-slate-950 p-2.5 rounded-2xl border border-slate-800">
              <Bot className="w-6 h-6 text-cyan-400 animate-pulse" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
              InsightFlow AI
              <span className="bg-gradient-to-r from-cyan-400 to-violet-400 text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full border border-cyan-500/20 shadow-neon">
                DATA INTEL v2.5
              </span>
            </h1>
            <p className="text-slate-400 text-xs font-medium">Accelerating Decisions with Intelligent Data</p>
          </div>
        </div>

        {/* Global Select Controls & Upload Trigger */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
          <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-1.5 w-full sm:w-auto">
            <Database className="w-4 h-4 text-cyan-400" />
            <select
              value={selectedTemplateId}
              onChange={handleTemplateChange}
              disabled={isProcessing}
              className="bg-transparent text-xs text-white outline-none cursor-pointer pr-4 font-semibold w-full sm:w-44"
            >
              <option value="retail_sales" className="bg-slate-950">Global Retail Hub</option>
              <option value="hospital_ops" className="bg-slate-950">Metro ER wait times</option>
              <option value="mfg_telemetry" className="bg-slate-950">Assembly Telemetry</option>
              <option value="fin_ledger" className="bg-slate-950">Banking Ledger Log</option>
              {customData && <option value="custom_upload" className="bg-slate-950">Custom CSV Upload</option>}
            </select>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".csv"
            className="hidden"
          />

          <button
            onClick={triggerUploadClick}
            disabled={isProcessing}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90 transition-all font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 active:scale-95 shrink-0"
          >
            <Upload className="w-4 h-4" />
            Upload CSV File
          </button>

          {analysis && (
            <button
              onClick={() => setShowReportModal(true)}
              className="bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 transition-all font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 shrink-0 active:scale-95"
            >
              <FileText className="w-4 h-4 text-violet-400" />
              Exec Summary PDF
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6 space-y-6">
        
        {/* PIPELINE PROCESSING ANIMATION WINDOW */}
        {isProcessing ? (
          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-12 text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[480px]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.05),transparent_60%)]" />
            
            {/* Spinning gradient ring */}
            <div className="relative w-28 h-28 mb-8 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-slate-800" />
              <div className="absolute inset-0 rounded-full border-4 border-t-cyan-400 border-r-violet-500 animate-spin" />
              <Bot className="w-10 h-10 text-cyan-400" />
            </div>

            <h3 className="text-2xl font-black text-white mb-2 tracking-tight">InsightFlow Accelerator Active</h3>
            <p className="text-slate-400 text-sm max-w-md mb-8">
              Compiling source nodes and offloading tabular calculations onto NVIDIA GPU clusters...
            </p>

            {/* Simulated pipeline steps check */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 w-full max-w-3xl">
              {[
                { label: "Data Schema Validation", step: 1 },
                { label: "BigQuery Ingestion", step: 2 },
                { label: "cuDF GPU Tabulations", step: 3 },
                { label: "Gemini AI Context Summarization", step: 4 },
              ].map((item) => (
                <div
                  key={item.step}
                  className={`border p-4 rounded-2xl flex flex-col items-center gap-2 transition-all duration-300 ${
                    processingStep >= item.step
                      ? "bg-slate-900 border-cyan-500/40 text-cyan-400"
                      : "bg-slate-950/40 border-slate-900 text-slate-600"
                  }`}
                >
                  {processingStep > item.step ? (
                    <CheckCircle className="w-5 h-5 text-cyan-400" />
                  ) : processingStep === item.step ? (
                    <span className="w-5 h-5 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
                  ) : (
                    <Database className="w-5 h-5" />
                  )}
                  <span className="text-[11px] font-bold tracking-tight text-center">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        ) : loading ? (
          /* SKELETON LOADER */
          <div className="space-y-6 animate-pulse">
            <div className="bg-slate-900/60 h-32 rounded-3xl border border-slate-850" />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-slate-900/60 h-24 rounded-2xl border border-slate-850" />
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-900/60 h-80 rounded-3xl border border-slate-850" />
              <div className="bg-slate-900/60 h-80 rounded-3xl border border-slate-850" />
            </div>
          </div>
        ) : (
          /* ACTUAL ACTIVE DASHBOARD COMPONENT */
          <div className="space-y-6">
            
            {/* GEMINI EXECUTIVE NARRATIVE CARD */}
            {analysis && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-slate-900/80 via-slate-900/60 to-slate-950 border border-slate-800/80 rounded-3xl p-6 shadow-xl relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-80 h-full bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="flex flex-col md:flex-row items-start gap-5 relative z-10">
                  <div className="bg-gradient-to-tr from-cyan-400 to-blue-500 p-3 rounded-2xl text-white shrink-0 shadow-lg">
                    <Bot className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <h4 className="text-xs uppercase tracking-widest font-bold text-cyan-400 font-mono">
                        Active Dataset Summary
                      </h4>
                      <span className="text-slate-600 font-mono text-[10px]">|</span>
                      <span className="text-slate-400 text-[10px] font-mono">
                        Source: {currentTemplate?.name}
                      </span>
                    </div>
                    <p className="text-slate-100 text-sm md:text-base leading-relaxed font-sans">
                      {analysis.executiveSummary}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* RECENT SESSION UPLOADS HISTORY PANEL */}
            <RecentUploads
              uploads={recentUploads}
              onSelect={handleSelectRecentUpload}
              activeUploadId={activeUploadId}
              onRemove={handleRemoveRecentUpload}
            />

            {/* CORE KPI CARDS GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {currentTemplate?.kpis?.map((kpi: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-slate-900/50 backdrop-blur-xl border border-slate-850 hover:border-slate-800 rounded-2xl p-4.5 shadow-md flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <div className="text-slate-400 text-xs font-semibold">{kpi.label}</div>
                    <div className="text-2xl font-black text-white tracking-tight">{kpi.value}</div>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono">
                      <span
                        className={
                          kpi.trend === "up"
                            ? "text-emerald-400"
                            : kpi.trend === "down"
                            ? "text-rose-400"
                            : "text-slate-400"
                        }
                      >
                        {kpi.change}
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl text-cyan-400">
                    {/* Fallback to simple icon */}
                    <Zap className="w-5 h-5 text-cyan-400" />
                  </div>
                </div>
              ))}
            </div>

            {/* SPLIT SCREEN DASHBOARD: ACCELERATION PANEL VS FORECAST PANEL */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {currentTemplate?.gpuMetrics && (
                <AccelerationDashboard metrics={currentTemplate.gpuMetrics} />
              )}
              {analysis && currentTemplate?.data && (
                <ForecastChart
                  templateId={currentTemplate.id}
                  data={currentTemplate.data}
                  forecastText={analysis.forecastingExplanations}
                />
              )}
            </div>

            {/* SPLIT SCREEN ACTIONS HUB: STRATEGIC SIMULATOR VS REC HUB */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ScenarioPlanner templateId={currentTemplate?.id || "retail_sales"} />
              {analysis && (
                <RecommendationPanel
                  recommendations={analysis.recommendations}
                  anomalies={currentTemplate?.anomalies || []}
                />
              )}
            </div>

            {/* AI DECISIONS & TALENT ROW */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {currentTemplate && (
                <ResumeAnalyzer templateId={currentTemplate.id} />
              )}
              {currentTemplate && (
                <AIAnalystChat
                  templateId={currentTemplate.id}
                  customData={customData}
                  isSimulatedMode={isSimulatedMode}
                />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer credits with visual clean limits */}
      <footer className="mt-12 border-t border-slate-900 py-6 text-center text-xs text-slate-500 font-mono">
        <p>&copy; 2026 InsightFlow AI. NVIDIA GPUs and cuDF RAPIDS pipelines active.</p>
      </footer>

      {/* EXECUTIVE SUMMARY PDF EXPORT REPORT WINDOW MODAL */}
      {showReportModal && analysis && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-2xl shadow-2xl relative max-h-[85vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-400" />
                Executive Decision Intelligence Report
              </h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-slate-400 hover:text-white font-mono text-sm"
              >
                [Close]
              </button>
            </div>

            {/* Report Content */}
            <div className="space-y-6 text-slate-200 text-sm leading-relaxed text-left font-sans py-2">
              <div className="border border-slate-800/80 p-4.5 rounded-2xl bg-slate-950/60">
                <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest mb-1.5">
                  1. Executive Summary
                </div>
                <p className="text-xs text-slate-300 font-sans">{analysis.executiveSummary}</p>
              </div>

              <div>
                <div className="text-[10px] text-violet-400 font-bold uppercase tracking-widest mb-2.5">
                  2. GPU-Accelerated Analytical Insights
                </div>
                <div className="space-y-3">
                  {analysis.insights?.map((ins: any, idx: number) => (
                    <div key={idx} className="bg-slate-950/40 p-3.5 rounded-xl border border-slate-800/60">
                      <div className="text-xs font-bold text-white mb-1 flex items-center justify-between">
                        {ins.title}
                        <span className="text-[10px] font-mono text-cyan-400">{ins.metric}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-sans">{ins.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[10px] text-amber-400 font-bold uppercase tracking-widest mb-2.5">
                  3. Priority Action Recommendations
                </div>
                <div className="space-y-3">
                  {analysis.recommendations?.map((rec: any, idx: number) => (
                    <div key={idx} className="bg-slate-950/40 p-3.5 rounded-xl border border-slate-800/60">
                      <div className="text-xs font-bold text-white mb-1 flex items-center justify-between">
                        {rec.action}
                        <span className="text-[9px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 font-mono">
                          {rec.priority}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 font-sans">{rec.impactDescription}</p>
                      <div className="text-[9px] text-slate-500 font-mono mt-2">Timeframe: {rec.timeframe}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-cyan-500/5 border border-cyan-500/10 p-3 rounded-xl text-center text-xs text-cyan-400 font-mono">
                Speedup factor: {currentTemplate?.gpuMetrics?.speedup || "12x"}x | Rows Processed:{" "}
                {currentTemplate?.gpuMetrics?.rowsProcessed || "10M"} | Status: Validated C-Level
              </div>
            </div>

            {/* Actions Footer */}
            <div className="flex justify-end gap-3 border-t border-slate-800 pt-4 mt-6">
              <button
                onClick={() => {
                  window.print();
                }}
                className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 active:scale-95 transition-all"
              >
                <Download className="w-4 h-4" /> Download PDF Report
              </button>
              <button
                onClick={() => setShowReportModal(false)}
                className="bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs px-4 py-2 rounded-xl"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
