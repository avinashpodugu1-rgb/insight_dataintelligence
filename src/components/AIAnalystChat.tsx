import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Bot, User, Sparkles, Volume2, HelpCircle } from "lucide-react";
import Markdown from "react-markdown";

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  isSimulated?: boolean;
}

interface AIAnalystChatProps {
  templateId: string;
  customData: any[] | null;
  isSimulatedMode: boolean;
}

const PRE_SEEDED_QUESTIONS = [
  "Why did sales decrease in July?",
  "What products should I restock?",
  "Which areas or metrics have highest risk?",
  "Give me a bulleted executive summary of this data",
];

export default function AIAnalystChat({ templateId, customData, isSimulatedMode }: AIAnalystChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "assistant",
      text: "Hello! I am your **Gemini Data Analyst**. I have indexed this dataset using accelerated GPU processing. Ask me any strategic questions or run what-if predictions!",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isTyping) return;

    const userMsgId = `user-${Date.now()}`;
    const newMsg: ChatMessage = {
      id: userMsgId,
      sender: "user",
      text: textToSend,
    };

    setMessages((prev) => [...prev, newMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          templateId,
          customData,
        }),
      });
      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "assistant",
          text: data.text || "I was unable to analyze that query. Please try another question.",
          isSimulated: data.isSimulated,
        },
      ]);
    } catch (err) {
      console.error("Chat fetch error:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          sender: "assistant",
          text: "I encountered a network timeout while querying the database nodes. Please retry your question.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div id="ai-analyst-chat" className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col h-[520px] relative overflow-hidden">
      {/* Absolute background effects */}
      <div className="absolute top-0 right-0 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-tr from-cyan-500 to-blue-500 rounded-xl text-white">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-white tracking-tight flex items-center gap-1.5">
              Gemini Executive Analyst
              <span className="flex items-center gap-1 bg-cyan-500/15 text-cyan-400 text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded border border-cyan-500/20">
                <Sparkles className="w-3 h-3" /> Live Agent
              </span>
            </h4>
            <p className="text-slate-400 text-xs">Direct conversational data-analyst engine</p>
          </div>
        </div>
        {isSimulatedMode && (
          <div className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full font-mono font-medium">
            Simulation Active
          </div>
        )}
      </div>

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4 relative z-10 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
            {msg.sender === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 text-cyan-400">
                <Bot className="w-4 h-4" />
              </div>
            )}
            <div
              className={`max-w-[85%] rounded-2xl p-3.5 text-sm leading-relaxed shadow-lg ${
                msg.sender === "user"
                  ? "bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-tr-none"
                  : "bg-slate-950/80 text-slate-200 border border-slate-800/85 rounded-tl-none"
              }`}
            >
              <div className="markdown-body">
                <Markdown>{msg.text}</Markdown>
              </div>
              {msg.isSimulated && (
                <div className="text-[9px] text-slate-500 mt-2 border-t border-slate-900 pt-1.5 flex items-center gap-1">
                  <HelpCircle className="w-3 h-3 text-cyan-500" />
                  Processed via dynamic simulation engine. Configure GEMINI_API_KEY for live LLM.
                </div>
              )}
            </div>
            {msg.sender === "user" && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-violet-600 flex items-center justify-center shrink-0 text-white font-bold text-xs">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 text-cyan-400">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-950/80 border border-slate-800 text-slate-200 rounded-2xl rounded-tl-none p-3.5 text-sm flex items-center gap-1 shadow-lg">
              <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" />
              <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              <span className="text-slate-400 text-xs ml-2">Analyzing data with cuDF...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Pre-seeded Guided Options */}
      <div className="mb-3 relative z-10">
        <div className="text-xs text-slate-500 mb-1.5 font-medium flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          Suggested queries for this dataset:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRE_SEEDED_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              disabled={isTyping}
              className="text-[11px] text-slate-300 bg-slate-950 hover:bg-slate-800 active:scale-95 border border-slate-800 rounded-lg px-2.5 py-1.5 transition-all text-left truncate max-w-full"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(input);
        }}
        className="flex gap-2 relative z-10"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isTyping}
          placeholder="Ask anything about this dataset..."
          className="flex-1 bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-500 outline-none focus:ring-1 focus:ring-cyan-500 transition-all"
        />
        <button
          type="submit"
          disabled={isTyping || !input.trim()}
          className="bg-gradient-to-tr from-cyan-500 to-blue-500 hover:opacity-90 active:scale-95 transition-all rounded-xl p-3 text-white flex items-center justify-center disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
