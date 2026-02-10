import React, { useState, useRef, useEffect } from 'react';
import { LeanCanvasData, LoadingState } from './types';
import { generateClarifyingQuestions, generateLeanPlan } from './services/geminiService';
import { formatPlanToHtml } from './services/googleService';
import { PlanSection } from './components/PlanSection';
import { ViabilityChart } from './components/ViabilityChart';

// Icons
const Icons = {
  Identity: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Problem: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>,
  Solution: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/></svg>,
  Target: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
  Competition: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>,
  Revenue: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>,
  Marketing: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>,
  Expenses: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>,
  Team: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Milestones: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>,
  Idea: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>,
  Download: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>,
  Magic: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M9 5H1"/><path d="m3 7 4-4"/></svg>
};

export default function App() {
  const [idea, setIdea] = useState("");
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [plan, setPlan] = useState<LeanCanvasData | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [error, setError] = useState<string | null>(null);
  
  // Focus input on mount
  const inputRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Step 1: Analyze Idea and get Questions
  const handleAnalyze = async () => {
    if (!idea.trim()) return;
    
    setLoadingState(LoadingState.ANALYZING);
    setError(null);
    setPlan(null);

    try {
      const qs = await generateClarifyingQuestions(idea);
      setQuestions(qs);
      setAnswers(new Array(qs.length).fill(""));
      setLoadingState(LoadingState.QUESTIONING);
    } catch (err: any) {
      setError(err.message || "Failed to analyze idea.");
      setLoadingState(LoadingState.ERROR);
    }
  };

  // Step 2: Generate Final Plan
  const handleGenerateFinalPlan = async () => {
    setLoadingState(LoadingState.GENERATING_PLAN);
    setError(null);
    
    try {
      // Combine questions and answers
      const qaPairs = questions.map((q, i) => ({
        question: q,
        answer: answers[i] || "No answer provided"
      }));

      const data = await generateLeanPlan(idea, qaPairs);
      setPlan(data);
      setLoadingState(LoadingState.COMPLETE);
    } catch (err: any) {
      setError(err.message || "Failed to generate plan.");
      setLoadingState(LoadingState.ERROR);
    }
  };

  const handleReset = () => {
    setPlan(null);
    setQuestions([]);
    setAnswers([]);
    setLoadingState(LoadingState.IDLE);
    setIdea("");
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  const handlePrint = (e: React.MouseEvent) => {
    e.preventDefault();
    window.print();
  };

  const handleDownload = () => {
    if (!plan) return;
    const htmlContent = formatPlanToHtml(plan);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plan.appName.replace(/\s+/g, '_')}_LeanPlan.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAnswerChange = (index: number, val: string) => {
    const newAnswers = [...answers];
    newAnswers[index] = val;
    setAnswers(newAnswers);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 print:bg-white print:pb-0 print:h-auto print:overflow-visible">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
               {Icons.Idea}
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Lean<span className="text-indigo-600">Idea</span>Machine
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
             {loadingState === LoadingState.COMPLETE && (
               <button 
                 onClick={handleReset}
                 className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors hidden sm:block"
               >
                 New Plan
               </button>
             )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 print:p-0 print:max-w-none print:w-full">
        
        {/* State 1: Input Idea */}
        {loadingState === LoadingState.IDLE && (
          <div className="max-w-2xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="space-y-4">
              <h2 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Kill decision fatigue.
                <br />
                <span className="text-indigo-600">Execute ideas.</span>
              </h2>
              <p className="text-lg text-slate-600 max-w-xl mx-auto">
                Stop letting your 1000s of ideas gather dust. Enter a rough concept below, and our AI Agent will interview you to build a robust Lean Business Plan.
              </p>
            </div>

            <div className="bg-white p-2 rounded-2xl shadow-xl shadow-indigo-100 border border-slate-200">
              <textarea
                ref={inputRef}
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="e.g., A subscription service for ugly vegetables that would otherwise be thrown away..."
                className="w-full h-32 p-4 text-lg text-slate-800 placeholder:text-slate-400 border-none outline-none resize-none rounded-xl bg-transparent"
              />
              <div className="flex justify-between items-center px-4 pb-2 pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-400 font-medium">
                  {idea.length} chars
                </span>
                <button
                  onClick={handleAnalyze}
                  disabled={!idea.trim()}
                  className={`px-6 py-2.5 rounded-xl font-semibold text-white transition-all shadow-lg shadow-indigo-200 flex items-center gap-2
                    ${idea.trim() 
                      ? 'bg-indigo-600 hover:bg-indigo-700 hover:-translate-y-0.5' 
                      : 'bg-slate-300 cursor-not-allowed'}`}
                >
                  {Icons.Magic}
                  Start Analysis
                </button>
              </div>
            </div>
          </div>
        )}

        {/* State 2: Analyzing / Thinking */}
        {(loadingState === LoadingState.ANALYZING || loadingState === LoadingState.GENERATING_PLAN) && (
          <div className="flex flex-col items-center justify-center py-20 space-y-6 animate-in fade-in duration-500">
             <div className="relative">
                <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-600">
                   {Icons.Idea}
                </div>
             </div>
             <p className="text-lg font-medium text-slate-600 animate-pulse text-center">
               {loadingState === LoadingState.ANALYZING 
                 ? "Analysing your concept for gaps..." 
                 : "Running diagnostic tests and generating final plan..."}
             </p>
          </div>
        )}

        {/* State 3: Agent Questions */}
        {loadingState === LoadingState.QUESTIONING && (
           <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
             <div className="text-center mb-8">
               <h2 className="text-2xl font-bold text-slate-900">Agentic Interview</h2>
               <p className="text-slate-600 mt-2">The AI has identified 3 key areas that need clarification to build a viable plan.</p>
             </div>
             
             {questions.map((q, idx) => (
               <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                 <label className="block text-sm font-semibold text-indigo-600 mb-2">
                   Question {idx + 1}
                 </label>
                 <p className="text-lg text-slate-800 font-medium mb-4">{q}</p>
                 <textarea
                   value={answers[idx]}
                   onChange={(e) => handleAnswerChange(idx, e.target.value)}
                   placeholder="Type your answer here..."
                   className="w-full h-24 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none text-slate-700 bg-slate-50"
                 />
               </div>
             ))}

             <div className="flex justify-end pt-4">
                <button
                  onClick={handleGenerateFinalPlan}
                  className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all flex items-center gap-2"
                >
                  {Icons.Magic}
                  Generate Full Plan
                </button>
             </div>
           </div>
        )}

        {/* State 4: Error State */}
        {loadingState === LoadingState.ERROR && (
          <div className="max-w-md mx-auto mt-10 p-6 bg-red-50 border border-red-200 rounded-xl text-center">
            <h3 className="text-red-800 font-semibold mb-2">Something went wrong</h3>
            <p className="text-red-600 text-sm mb-4">{error}</p>
            <button 
              onClick={() => setLoadingState(LoadingState.IDLE)}
              className="text-indigo-600 hover:underline text-sm font-medium"
            >
              Try Again
            </button>
          </div>
        )}

        {/* State 5: Results Section */}
        {loadingState === LoadingState.COMPLETE && plan && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            
            {/* Plan Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 print:border-none print:pb-4">
              <div>
                <h2 className="text-3xl font-bold text-slate-900">{plan.appName}</h2>
                <p className="text-slate-500 mt-1">Lean Business Plan Generated by AI</p>
                {/* Error during save - Only relevant if other save methods existed, but keeping generic error display is fine */}
                {error && loadingState === LoadingState.COMPLETE && (
                   <p className="text-sm text-red-600 mt-2">{error}</p>
                )}
              </div>
              <div className="flex gap-3 print:hidden items-center">
                 <button 
                   onClick={handlePrint} 
                   className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 font-medium text-sm transition-colors shadow-sm cursor-pointer sm:hidden"
                 >
                   Print
                 </button>

                  <button 
                   onClick={handleDownload} 
                   className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium text-sm transition-colors shadow-sm shadow-indigo-200 cursor-pointer"
                   title="Download as HTML file"
                 >
                   {Icons.Download}
                   <span>Download HTML</span>
                 </button>
              </div>
            </div>

            {/* Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 print:gap-4 print:grid-cols-2">
              
              {/* Identity & Problem */}
              <div className="lg:col-span-2 space-y-6 print:space-y-4">
                <PlanSection 
                  title="Identity" 
                  content={plan.identity} 
                  icon={Icons.Identity}
                  className="bg-indigo-50 border-indigo-100"
                />
                 <PlanSection 
                  title="Problem" 
                  content={plan.problem} 
                  icon={Icons.Problem}
                />
              </div>

              {/* Viability Chart */}
              <div className="lg:col-span-2 print:break-inside-avoid">
                 <ViabilityChart data={plan.viability} />
              </div>

              {/* Solution & Target Market */}
              <div className="lg:col-span-2">
                <PlanSection 
                  title="Our Solution" 
                  content={plan.solution} 
                  icon={Icons.Solution}
                  className="h-full"
                />
              </div>
              <div className="lg:col-span-2">
                <PlanSection 
                  title="Target Market" 
                  content={plan.targetMarket} 
                  icon={Icons.Target}
                  className="h-full"
                />
              </div>

              {/* Competition & Revenue */}
              <div className="lg:col-span-2">
                <PlanSection 
                  title="The Competition" 
                  content={plan.competition} 
                  icon={Icons.Competition}
                  className="h-full"
                />
              </div>
              <div className="lg:col-span-2">
                <PlanSection 
                  title="Revenue Streams" 
                  content={plan.revenueStreams} 
                  icon={Icons.Revenue}
                  className="h-full border-emerald-100 bg-emerald-50/50"
                />
              </div>

              {/* Marketing & Expenses */}
              <div className="lg:col-span-2">
                <PlanSection 
                  title="Marketing Activities" 
                  content={plan.marketingActivities} 
                  icon={Icons.Marketing}
                  className="h-full"
                />
              </div>
              <div className="lg:col-span-2">
                <PlanSection 
                  title="Expenses" 
                  content={plan.expenses} 
                  icon={Icons.Expenses}
                  className="h-full"
                />
              </div>

              {/* Team & Milestones */}
              <div className="lg:col-span-2">
                 <PlanSection 
                  title="Team & Key Roles" 
                  content={plan.teamAndRoles} 
                  icon={Icons.Team}
                  className="h-full"
                />
              </div>
               <div className="lg:col-span-2">
                 <PlanSection 
                  title="Milestones" 
                  content={plan.milestones} 
                  icon={Icons.Milestones}
                  className="h-full"
                />
              </div>

            </div>
          </div>
        )}
      </main>
    </div>
  );
}