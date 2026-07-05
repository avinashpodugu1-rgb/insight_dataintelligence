import React, { useState, useEffect } from "react";
import { 
  FileText, Upload, Sparkles, CheckCircle2, AlertTriangle, 
  HelpCircle, Briefcase, DollarSign, Bot, Send, User, ChevronRight, RefreshCw, Info 
} from "lucide-react";
import { motion } from "motion/react";

interface ResumeAnalyzerProps {
  templateId: string;
}

interface ResumeAnalysis {
  candidateName: string;
  targetRole: string;
  matchScore: number;
  strengths: string[];
  skillGaps: string[];
  organizationalImpact: string;
  salaryRecommendation: {
    bracket: string;
    rationale: string;
  };
}

const PRE_SEEDED_CANDIDATES = [
  {
    name: "Michael Chen",
    domain: "Retail & E-Commerce",
    resumeText: "Michael Chen - Principal DevOps & POS Systems Architect.\nExperience: 10+ years at retail platforms. Designed ultra-high throughput point-of-sale synchronizers and real-time inventory systems. Expert in distributed database lag correction, multi-branch APIs, and custom database indices.",
  },
  {
    name: "Sarah Connor",
    domain: "Hospital & Clinical Ops",
    resumeText: "Sarah Connor - Clinical Operations Lead & Nurse Practitioner.\nExperience: 8 years directing emergency triage and nurse staffing rotations. Implemented overlap shift optimization frameworks and patient check-in kiosks. Expert in reducing ER wait bottlenecks and managing staff-to-patient stress levels.",
  },
  {
    name: "Alex Mercer",
    domain: "Factory IoT & Telemetry",
    resumeText: "Alex Mercer - Industry 4.0 Mechanical Telemetry Specialist.\nExperience: 6 years with factory automation sensors. Developed automated predictive maintenance engines to spot vibration anomalies, bearing wear-and-tear, and motor overheating in high-temperature environments.",
  },
  {
    name: "Elena Rostova",
    domain: "Credit Risk & Fin Ledger",
    resumeText: "Elena Rostova - Financial Fraud Investigator & Certified Anti-Money Laundering Specialist.\nExperience: 7 years as Chief Risk officer analyzing high-velocity transactions, identifying Russian Proxy Wire networks, and constructing real-time fraud scoring classifiers.",
  }
];

export default function ResumeAnalyzer({ templateId }: ResumeAnalyzerProps) {
  const [selectedCandidate, setSelectedCandidate] = useState<string>("");
  const [resumeText, setResumeText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [isSimulated, setIsSimulated] = useState(true);

  // Resume Chat states
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{ sender: "user" | "bot"; text: string }[]>([]);
  const [isChatTyping, setIsChatTyping] = useState(false);

  // Run initial analysis based on current template on load
  useEffect(() => {
    // Select best candidate based on active template to provide a great starting state
    let matchedName = "Michael Chen";
    if (templateId === "hospital_ops") matchedName = "Sarah Connor";
    if (templateId === "mfg_telemetry") matchedName = "Alex Mercer";
    if (templateId === "fin_ledger") matchedName = "Elena Rostova";

    const candidate = PRE_SEEDED_CANDIDATES.find(c => c.name === matchedName);
    if (candidate) {
      setSelectedCandidate(candidate.name);
      setResumeText(candidate.resumeText);
      triggerResumeAnalysis(candidate.resumeText);
    }
  }, [templateId]);

  const triggerResumeAnalysis = async (text: string) => {
    setIsAnalyzing(true);
    setChatMessages([]); // Reset chat when resume changes

    try {
      const res = await fetch("/api/analyze-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText: text, templateId }),
      });
      const data = await res.json();
      setAnalysis(data.analysis);
      setIsSimulated(data.isSimulated);

      // Populate welcome message in resume chatbot
      setChatMessages([
        {
          sender: "bot",
          text: `Hi, I am the **AI Talent Advisor**. I have completed a cognitive match for **${data.analysis.candidateName}** with respect to your active operations. \n\nAsk me anything about their qualifications, operational fit, or technical experience!`,
        }
      ]);
    } catch (err) {
      console.error("Resume analysis error", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handlePreSeededSelect = (candidateName: string) => {
    const cand = PRE_SEEDED_CANDIDATES.find(c => c.name === candidateName);
    if (cand) {
      setSelectedCandidate(cand.name);
      setResumeText(cand.resumeText);
      triggerResumeAnalysis(cand.resumeText);
    }
  };

  const handleCustomResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setSelectedCandidate("Custom File");
        setResumeText(text);
        triggerResumeAnalysis(text);
      }
    };
    reader.readAsText(file);
  };

  // Chat specific to candidate resume
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatTyping || !analysis) return;

    const userText = chatInput;
    setChatInput("");
    setChatMessages(prev => [...prev, { sender: "user", text: userText }]);
    setIsChatTyping(true);

    try {
      // Prompt specialized for candidate questions
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Regarding the candidate ${analysis.candidateName} (Target Job: ${analysis.targetRole}, Match Score: ${analysis.matchScore}%), who has this resume content:\n${resumeText}\n\nUser Question: ${userText}`,
          templateId,
        }),
      });
      const data = await response.json();
      setChatMessages(prev => [...prev, { sender: "bot", text: data.text }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { sender: "bot", text: "I ran into a server error analyzing that candidate question." }]);
    } finally {
      setIsChatTyping(false);
    }
  };

  // Helper for score dial colors
  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-400 stroke-emerald-400";
    if (score >= 75) return "text-cyan-400 stroke-cyan-400";
    return "text-amber-400 stroke-amber-400";
  };

  return (
    <div id="ai-resume-analyzer" className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between h-full">
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-tr from-cyan-500 to-violet-500 rounded-xl text-white">
              <Briefcase className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="font-bold text-white tracking-tight flex items-center gap-1.5">
                AI Recruiter & Talent Fit
                <span className="bg-cyan-500/15 text-cyan-400 text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded border border-cyan-500/20 group relative">
                  Talent Engine
                  {/* Tooltip */}
                  <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-950 text-slate-200 border border-slate-800 text-[10px] px-2 py-1 rounded shadow-xl w-44 z-50 normal-case font-sans">
                    Matches candidates with active operations datasets using cognitive vector scoring.
                  </span>
                </span>
              </h4>
              <p className="text-slate-400 text-xs">Instantly cross-reference applicant profiles with operational bottlenecks</p>
            </div>
          </div>
          {isSimulated && (
            <span className="bg-amber-500/10 text-amber-400 text-[10px] font-mono border border-amber-500/20 px-2 py-0.5 rounded-full">
              Demo Sandbox
            </span>
          )}
        </div>

        {/* Action controls (Upload & Quick selects) */}
        <div className="mb-5 relative z-10 flex flex-wrap items-center gap-2.5">
          {/* Quick Select Candidates */}
          <div className="flex-1 min-w-[180px]">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
              Select Demo Resume:
              <Info className="w-3.5 h-3.5 text-slate-500 hover:text-slate-400 cursor-help group relative" />
              {/* Tooltip */}
              <span className="absolute bottom-full left-0 mb-1.5 hidden group-hover:block bg-slate-950 text-slate-300 border border-slate-800 text-[10px] p-2 rounded shadow-xl w-48 z-50 normal-case font-sans">
                Quickly select pre-made resumes matching each operational template.
              </span>
            </label>
            <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
              {PRE_SEEDED_CANDIDATES.map((cand) => (
                <button
                  key={cand.name}
                  onClick={() => handlePreSeededSelect(cand.name)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition-all shrink-0 ${
                    selectedCandidate === cand.name
                      ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/40 font-bold"
                      : "bg-slate-950/40 text-slate-400 border-slate-900 hover:bg-slate-850 hover:text-slate-300"
                  }`}
                >
                  {cand.name}
                </button>
              ))}
            </div>
          </div>

          {/* Upload Button */}
          <div className="shrink-0 pt-5">
            <input
              type="file"
              id="resume-file-input"
              accept=".txt"
              onChange={handleCustomResumeUpload}
              className="hidden"
            />
            <label
              htmlFor="resume-file-input"
              className="bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-200 transition-all font-semibold text-[11px] px-3.5 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer active:scale-95 text-center"
            >
              <Upload className="w-3.5 h-3.5 text-cyan-400" />
              Upload .TXT Resume
            </label>
          </div>
        </div>

        {/* ANALYSIS RESULT DISPLAY */}
        {isAnalyzing ? (
          <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-10 text-center flex flex-col items-center justify-center h-80 relative z-10">
            <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mb-4" />
            <h5 className="font-bold text-white text-sm mb-1">Evaluating Cognitive Skills Fit...</h5>
            <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
              Matching resume experience vectors with operational constraints and anomaly clusters...
            </p>
          </div>
        ) : analysis ? (
          <div className="space-y-4 relative z-10">
            {/* Top overview row with Match dial */}
            <div className="bg-slate-950/70 border border-slate-850/80 p-4 rounded-2xl flex items-center gap-4">
              {/* Radial Dial matched score */}
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    className="stroke-slate-800"
                    strokeWidth="3.5"
                    fill="transparent"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    className={getScoreColor(analysis.matchScore)}
                    strokeWidth="4"
                    fill="transparent"
                    strokeDasharray={163.3}
                    strokeDashoffset={163.3 - (163.3 * analysis.matchScore) / 100}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
                  <span className="text-[14px] font-black text-white">{analysis.matchScore}%</span>
                  <span className="text-[7px] text-slate-500 uppercase tracking-widest">Match</span>
                </div>
              </div>

              {/* Title & Core Role */}
              <div className="min-w-0 flex-1">
                <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest font-mono">
                  Operational Candidate Sourced
                </div>
                <h5 className="font-bold text-white text-sm truncate">{analysis.candidateName}</h5>
                <p className="text-slate-400 text-xs flex items-center gap-1 mt-0.5 font-medium">
                  <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                  Target: {analysis.targetRole}
                </p>
              </div>
            </div>

            {/* Strategic ROI impact box */}
            <div className="bg-slate-950/40 border border-slate-850/80 p-4 rounded-xl flex items-start gap-3 relative group">
              <Sparkles className="w-4 h-4 text-violet-400 shrink-0 mt-0.5 animate-pulse" />
              <div className="text-left">
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1 flex items-center gap-1">
                  Active Operational ROI Contribution:
                  <Info className="w-3.5 h-3.5 text-slate-500 cursor-help" />
                  {/* Tooltip */}
                  <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1.5 hidden group-hover:block bg-slate-950 text-slate-200 border border-slate-800 text-[10px] p-2 rounded shadow-xl w-56 z-50 normal-case font-sans font-medium">
                    Explains exactly how this candidate's skill matrix solves current business bottleneck metrics.
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-sans font-medium">
                  {analysis.organizationalImpact}
                </p>
              </div>
            </div>

            {/* Strengths and gaps list */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Strengths */}
              <div className="bg-slate-950/30 border border-slate-850/60 p-3 rounded-xl">
                <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Core Fit Strengths
                </div>
                <ul className="space-y-1.5 text-[11px] text-slate-300">
                  {analysis.strengths?.map((str, idx) => (
                    <li key={idx} className="flex items-start gap-1">
                      <ChevronRight className="w-3 h-3 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Skill Gaps */}
              <div className="bg-slate-950/30 border border-slate-850/60 p-3 rounded-xl">
                <div className="text-[10px] font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  Areas to Interview / Gaps
                </div>
                <ul className="space-y-1.5 text-[11px] text-slate-300">
                  {analysis.skillGaps?.map((gap, idx) => (
                    <li key={idx} className="flex items-start gap-1">
                      <ChevronRight className="w-3 h-3 text-amber-500/80 shrink-0 mt-0.5" />
                      <span>{gap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Executive Compensation recommendation */}
            <div className="bg-slate-950/50 border border-slate-850/50 p-3 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 font-mono">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span>Strategic Compensation Bracket:</span>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                  {analysis.salaryRecommendation?.bracket}
                </span>
                <p className="text-[9px] text-slate-500 mt-1 italic font-sans max-w-[240px] text-left sm:text-right">
                  {analysis.salaryRecommendation?.rationale}
                </p>
              </div>
            </div>

            {/* INTERACTIVE CANDIDATE TALENT CHATBOT */}
            <div className="border-t border-slate-800 pt-4 mt-3">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Bot className="w-4 h-4 text-cyan-400" />
                Chat with Candidate's Resume Profile
              </div>

              <div className="bg-slate-950 border border-slate-850/95 rounded-xl p-3 h-36 overflow-y-auto space-y-2 mb-2 scrollbar-thin scrollbar-thumb-slate-800 text-[11px]">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex gap-2 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] rounded-xl px-2.5 py-1.5 leading-relaxed shadow-md ${
                      msg.sender === "user"
                        ? "bg-blue-600 text-white rounded-tr-none"
                        : "bg-slate-900 text-slate-200 border border-slate-800/80 rounded-tl-none text-left"
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isChatTyping && (
                  <div className="text-slate-500 flex items-center gap-1 animate-pulse">
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full" />
                    <span>Analyzing experience records...</span>
                  </div>
                )}
              </div>

              <form onSubmit={handleSendChatMessage} className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={isChatTyping}
                  placeholder={`Ask ${analysis.candidateName} about SQL, Python, shift handovers...`}
                  className="flex-1 bg-slate-950 border border-slate-850 focus:border-cyan-500 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none focus:ring-1 focus:ring-cyan-500 transition-all"
                />
                <button
                  type="submit"
                  disabled={isChatTyping || !chatInput.trim()}
                  className="bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-600 active:scale-95 transition-all rounded-xl px-3.5 flex items-center justify-center disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

          </div>
        ) : (
          <div className="text-slate-500 text-xs italic">Awaiting candidate profile evaluation...</div>
        )}
      </div>

      {/* Footer statistics */}
      <div className="mt-5 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-500 relative z-10">
        <span className="flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Cognitive Match Pipeline:
        </span>
        <span className="text-emerald-400 font-bold">100% Complete</span>
      </div>
    </div>
  );
}
