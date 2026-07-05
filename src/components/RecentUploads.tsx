import React from "react";
import { History, FileSpreadsheet, Clock, CheckCircle2, ChevronRight, Database, Info, Trash2 } from "lucide-react";

export interface UploadHistoryItem {
  id: string;
  filename: string;
  timestamp: string;
  rowCount: number;
  data: any[];
}

interface RecentUploadsProps {
  uploads: UploadHistoryItem[];
  onSelect: (upload: UploadHistoryItem) => void;
  activeUploadId: string | null;
  onRemove: (id: string) => void;
}

export default function RecentUploads({
  uploads,
  onSelect,
  activeUploadId,
  onRemove,
}: RecentUploadsProps) {
  if (uploads.length === 0) {
    return (
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-5 text-center relative overflow-hidden flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-500">
            <History className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-slate-400 text-xs uppercase tracking-wider flex items-center gap-1">
              Upload History
              <span className="group relative cursor-help">
                <Info className="w-3.5 h-3.5 text-slate-500" />
                <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-950 text-slate-200 border border-slate-800 text-[10px] p-2 rounded shadow-xl w-48 font-sans z-50 normal-case font-normal">
                  Tracks CSV files uploaded during your current browser session.
                </span>
              </span>
            </h4>
            <p className="text-slate-500 text-xs font-sans mt-0.5">No custom files uploaded in this session yet.</p>
          </div>
        </div>
        <div className="text-slate-600 text-[10px] font-mono border border-slate-850 px-2 py-1 rounded">
          Session Cache Empty
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-5 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5 mb-3.5 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-lg text-white">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1">
              Recent Session Uploads
              <span className="group relative cursor-help">
                <Info className="w-3.5 h-3.5 text-slate-400 hover:text-cyan-400" />
                <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-950 text-slate-200 border border-slate-800 text-[10px] p-2 rounded shadow-xl w-56 font-sans z-50 normal-case font-normal">
                  Toggle instantly between previously uploaded custom files to compare analysis pipelines.
                </span>
              </span>
            </h4>
            <p className="text-slate-400 text-[11px]">Compare custom pipelines computed on the active GPU context</p>
          </div>
        </div>
        <div className="bg-cyan-500/10 text-cyan-400 text-[10px] font-mono px-2 py-0.5 rounded border border-cyan-500/20">
          {uploads.length} File{uploads.length > 1 ? "s" : ""} Live
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 relative z-10 max-h-32 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 pr-1">
        {uploads.map((upload) => {
          const isActive = activeUploadId === upload.id;
          return (
            <div
              key={upload.id}
              className={`group flex items-center justify-between p-2.5 rounded-xl border transition-all text-left ${
                isActive
                  ? "bg-cyan-500/10 border-cyan-500/40 text-cyan-300"
                  : "bg-slate-950/40 border-slate-850 hover:bg-slate-900/60 hover:border-slate-800 text-slate-300"
              }`}
            >
              <button
                onClick={() => onSelect(upload)}
                className="flex-1 flex items-center gap-2.5 min-w-0"
              >
                <div className={`p-1.5 rounded-lg shrink-0 ${
                  isActive ? "bg-cyan-500/20 text-cyan-400 animate-pulse" : "bg-slate-900 text-slate-500 group-hover:text-slate-400"
                }`}>
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                
                <div className="min-w-0 text-left">
                  <div className="text-xs font-bold truncate pr-2 group-hover:text-white transition-colors">
                    {upload.filename}
                  </div>
                  <div className="flex items-center gap-2.5 mt-0.5 text-[9px] text-slate-500 font-mono">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-600" />
                      {upload.timestamp}
                    </span>
                    <span>|</span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <Database className="w-3 h-3 text-slate-600" />
                      {upload.rowCount} rows
                    </span>
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-1 shrink-0 ml-1.5">
                {isActive && (
                  <span className="bg-cyan-500/20 text-cyan-400 text-[9px] font-bold font-mono px-1.5 py-0.5 rounded">
                    Active
                  </span>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(upload.id);
                  }}
                  className="p-1 hover:bg-rose-500/20 text-slate-600 hover:text-rose-400 rounded-md transition-all group-hover:opacity-100"
                  title="Remove from history"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
