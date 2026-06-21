import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { api } from '../services/api.js';
import { compileCarbonStats } from '../utils/calculations.js';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Info,
  HelpCircle,
  AlertCircle
} from 'lucide-react';

export default function AIAdvisor() {
  const { user, isMock, db } = useAuth();
  
  const [stats, setStats] = useState(null);
  const [messages, setMessages] = useState([
    { 
      sender: 'ai', 
      text: "Hello! I am EcoTrack's AI Sustainability Advisor. I have analyzed your carbon logs. How can I help you reduce your carbon footprint today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const chatEndRef = useRef(null);

  // Suggested questions
  const sampleQuestions = [
    "How can I reduce transportation emissions?",
    "Why does composting help the environment?",
    "What is the impact of a vegetarian diet?",
    "How do I optimize home electricity use?"
  ];

  // Load activities to compile stats
  useEffect(() => {
    async function loadStats() {
      try {
        let list = [];
        if (isMock) {
          list = JSON.parse(localStorage.getItem(`ecotrack_activities_${user.uid}`) || '[]');
        } else {
          const snap = await getDocs(query(collection(db, 'activities'), where('userId', '==', user.uid)));
          snap.forEach(doc => list.push(doc.data()));
        }
        setStats(compileCarbonStats(list));
      } catch (err) {
        console.error("Failed compiling stats for AI:", err);
      }
    }
    loadStats();
  }, [user.uid]);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend) => {
    if (!textToSend.trim() || !stats) return;

    const userMessage = {
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputQuestion('');
    setLoading(true);
    setError('');

    try {
      // Query the Express server Gemini advisor endpoint
      const result = await api.getAIVectorAdvice(stats, [], user.token, textToSend);
      
      const aiResponseText = result.summary || "I couldn't construct a proper response. Please try again.";
      
      setMessages(prev => [
        ...prev, 
        { 
          sender: 'ai', 
          text: aiResponseText, 
          tips: result.tips,
          goals: result.goals,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err) {
      console.error(err);
      setError(err.message || 'AI service unavailable.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSendMessage(inputQuestion);
  };

  return (
    <div className="space-y-8 h-[calc(100vh-8rem)] flex flex-col">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">AI Sustainability Advisor</h1>
        <p className="text-slate-500 dark:text-zinc-500 text-sm mt-1">
          Ask questions about carbon reduction, green travel, energy conservation, and ecological alternatives.
        </p>
      </div>

      {/* Main Chat Panel */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-0">
        
        {/* Left Column: Tips & Stats Overview (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6 overflow-y-auto pr-2">
          
          {/* Stats Summary Panel */}
          <div className="glass-card space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Info className="h-4.5 w-4.5 text-emerald-500" />
              Footprint Summary
            </h3>
            <div className="space-y-2 text-xs text-slate-500 dark:text-zinc-400">
              <div className="flex justify-between">
                <span>Monthly CO₂ total:</span>
                <span className="font-bold text-slate-700 dark:text-zinc-300">{stats?.monthlyTotal || 0} kg</span>
              </div>
              <div className="flex justify-between">
                <span>Eco Score:</span>
                <span className="font-bold text-emerald-500">{stats?.sustainabilityScore || 0}/100</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Annual CO₂:</span>
                <span className="font-bold text-slate-700 dark:text-zinc-300">{(stats?.annualEstimate || 0).toFixed(1)} kg</span>
              </div>
            </div>
          </div>

          {/* Quick Suggestion Tags */}
          <div className="glass-card space-y-4 flex-1">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <HelpCircle className="h-4.5 w-4.5 text-emerald-500" />
              Suggested Queries
            </h3>
            <div className="flex flex-col gap-2">
              {sampleQuestions.map((q, idx) => (
                <button 
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  disabled={loading || !stats}
                  className="w-full text-left p-3 rounded-xl border border-slate-200/50 dark:border-zinc-800/30 hover:border-emerald-500 hover:bg-emerald-500/5 text-xs text-slate-600 dark:text-zinc-300 font-semibold transition-all disabled:opacity-50 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Chat Box (8 cols) */}
        <div className="lg:col-span-8 glass border border-slate-200/50 dark:border-zinc-800/40 rounded-3xl flex flex-col overflow-hidden h-full">
          
          {/* Chat Messages Log */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex gap-3.5 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
              >
                {/* Avatar Icon */}
                <div className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                  msg.sender === 'user' 
                    ? 'bg-emerald-500/10 text-emerald-600' 
                    : 'bg-sky-500/10 text-sky-500'
                }`}>
                  {msg.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                {/* Message Bubble */}
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-emerald-500 text-white rounded-tr-none'
                    : 'bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 rounded-tl-none'
                }`}>
                  <p>{msg.text}</p>
                  
                  {/* Additional parameters returned by Gemini */}
                  {msg.tips && msg.tips.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-200/30 space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider block">Recommended tips:</span>
                      {msg.tips.map((t, i) => (
                        <div key={i} className="text-xs p-2 rounded-lg bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/10 dark:border-emerald-500/20 text-slate-600 dark:text-zinc-300 font-semibold">
                          • [{t.category}] {t.text} ({t.impact})
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <span className={`text-[9px] block mt-1.5 text-right ${msg.sender === 'user' ? 'text-emerald-100' : 'text-slate-400'}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {/* Waiting indicator */}
            {loading && (
              <div className="flex gap-3.5 max-w-[85%]">
                <div className="h-8 w-8 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="p-4 bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 rounded-2xl rounded-tl-none flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-xs flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Form input bar */}
          <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200/50 dark:border-zinc-800/40 bg-white/20 dark:bg-zinc-950/20 flex gap-3">
            <input 
              type="text" 
              value={inputQuestion}
              onChange={e => setInputQuestion(e.target.value)}
              disabled={loading || !stats}
              placeholder={stats ? "Type a sustainability query..." : "Please log activities to enable advising."}
              className="glass-input flex-1"
              aria-label="Sustainability query"
            />
            <button 
              type="submit" 
              disabled={loading || !inputQuestion.trim() || !stats}
              className="btn-primary p-3 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-40"
              aria-label="Send message"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}
