
import React, { useEffect, useRef } from 'react';
import { VisualizationStep } from '../types';

interface ExecutionJournalProps {
    steps: VisualizationStep[];
    isFinished: boolean;
    isRunning: boolean;
    executionTime: number | null;
}

const ExecutionJournal: React.FC<ExecutionJournalProps> = ({ steps, isFinished, isRunning, executionTime }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: 'smooth'
            });
        }
    }, [steps]);

    const getBadgeStyle = (desc: string) => {
        const lower = desc.toLowerCase();
        if (lower.includes('start')) return 'bg-brand-info text-brand-info border-brand-info/20';
        if (lower.includes('found') || lower.includes('success') || lower.includes('complete')) return 'bg-brand-accent text-brand-accent border-brand-accent/20';
        if (lower.includes('pivot') || lower.includes('block')) return 'bg-brand-warning text-brand-warning border-brand-warning/20';
        if (lower.includes('update')) return 'bg-brand-secondary text-brand-secondary border-brand-secondary/20';
        return 'bg-slate-500 text-slate-500 border-slate-500/10';
    };

    return (
        <div className="flex flex-col h-full overflow-hidden bg-brand-surface/40 select-none">
            {/* Header */}
            <div className="p-10 border-b border-white/5 bg-brand-bg/40 backdrop-blur-2xl">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-4">
                        <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-brand-accent animate-ping' : 'bg-slate-700'}`}></span>
                        Event Log
                    </h2>
                    <span className="text-[10px] font-mono font-bold text-brand-secondary bg-brand-secondary/15 px-3 py-1 rounded-full border border-brand-secondary/10">
                        {steps.length} EVENTS
                    </span>
                </div>
                
                <div className="p-6 glass border border-white/5 rounded-3xl flex items-center justify-between shadow-2xl relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-r from-brand-secondary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10">
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1.5">Compute Latency</p>
                        <p className="text-4xl font-mono font-black text-brand-accent tracking-tighter">
                            {executionTime ? executionTime.toFixed(2) : '0.00'}<span className="text-xs ml-1.5 opacity-40 font-bold">ms</span>
                        </p>
                    </div>
                    <div className="text-right relative z-10">
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1.5">System State</p>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-xl border transition-colors ${isFinished ? 'bg-brand-accent/20 border-brand-accent text-brand-accent shadow-[0_0_15px_rgba(16,185,129,0.2)]' : isRunning ? 'bg-brand-secondary/20 border-brand-secondary text-brand-secondary shadow-[0_0_15px_rgba(139,92,246,0.2)]' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
                            {isFinished ? 'OPTIMIZED' : isRunning ? 'INFERENCE' : 'STANDBY'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Logs */}
            <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-10 pt-6 space-y-5 custom-scrollbar bg-gradient-to-b from-transparent to-brand-bg/30"
            >
                {steps.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-10">
                        <div className="w-20 h-20 border-2 border-dashed border-brand-secondary rounded-3xl animate-spin-slow mb-8"></div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.5em] text-brand-secondary">Ready for Signal</p>
                    </div>
                ) : (
                    steps.map((step, index) => (
                        <div 
                            key={index} 
                            className={`group relative flex flex-col gap-4 p-6 rounded-3xl transition-all duration-500 animate-in slide-in-from-right-10 fade-in shadow-xl border
                                ${index === steps.length - 1 ? 'bg-brand-secondary/15 border-brand-secondary/30 ring-1 ring-brand-secondary/10' : 'bg-brand-primary/20 border-white/5 hover:bg-brand-primary/40'}`}
                        >
                            <div className="flex justify-between items-center">
                                <span className={`text-[9px] font-black px-3 py-1 rounded-lg border bg-opacity-10 tracking-[0.15em] uppercase ${getBadgeStyle(step.description)}`}>
                                    LOG_{String(index + 1).padStart(4, '0')}
                                </span>
                                <span className="text-[10px] font-mono font-bold text-slate-700 group-hover:text-slate-500 transition-colors">
                                    {new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                </span>
                            </div>
                            <p className="text-[12px] font-bold leading-relaxed text-slate-300 font-mono italic">
                                <span className="text-brand-secondary mr-3 opacity-60">#</span>{step.description}
                            </p>
                            
                            {index === steps.length - 1 && isRunning && (
                                <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-1.5 h-10 bg-brand-accent rounded-full animate-pulse shadow-[0_0_12px_#10b981]"></div>
                            )}
                        </div>
                    ))
                )}
                <div className="h-10" />
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-white/5 bg-brand-bg/60 backdrop-blur-md">
                <div className="flex justify-between text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">
                    <span className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 bg-brand-secondary rounded-full"></div>
                        Graph Visualizer
                    </span>
                    <span className="font-mono">Created By Batman</span>
                </div>
            </div>

            <style>{`
                @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .animate-spin-slow { animation: spin-slow 20s linear infinite; }
            `}</style>
        </div>
    );
};

export default ExecutionJournal;
