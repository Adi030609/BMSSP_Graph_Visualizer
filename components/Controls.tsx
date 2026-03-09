
import React from 'react';
import { Algorithm, Node as NodeType } from '../types';

interface ControlsProps {
    numNodes: number;
    setNumNodes: (value: number) => void;
    selectedAlgorithm: Algorithm;
    setSelectedAlgorithm: (value: Algorithm) => void;
    startNodeId: string | null;
    setStartNodeId: (value: string | null) => void;
    endNodeId: string | null;
    setEndNodeId: (value: string | null) => void;
    nodes: NodeType[];
    generateGraph: () => void;
    runAlgorithm: () => void;
    reset: () => void;
    isRunning: boolean;
    isFinished: boolean;
    speed: number;
    setSpeed: (value: number) => void;
}

const ControlButton: React.FC<{ onClick: () => void; disabled?: boolean; variant?: 'primary' | 'secondary' | 'danger'; className?: string; children: React.ReactNode }> = ({ onClick, disabled, variant = 'primary', className, children }) => {
    const variants = {
        primary: 'bg-brand-secondary hover:bg-brand-secondary/80 text-white shadow-[0_0_25px_rgba(139,92,246,0.3)] hover:shadow-[0_0_35px_rgba(139,92,246,0.5)]',
        secondary: 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10',
        danger: 'bg-brand-danger/10 hover:bg-brand-danger text-brand-danger hover:text-white border border-brand-danger/20',
    };

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`w-full py-4 px-6 rounded-2xl font-extrabold uppercase tracking-widest text-[11px] transition-all duration-300 flex items-center justify-center gap-3 ${variants[variant]} ${disabled ? 'opacity-20 cursor-not-allowed grayscale' : 'active:scale-[0.97]'} ${className}`}
        >
            {children}
        </button>
    );
};

const Controls: React.FC<ControlsProps> = ({
    numNodes, setNumNodes, selectedAlgorithm, setSelectedAlgorithm, generateGraph, runAlgorithm, reset, isRunning, isFinished, startNodeId, endNodeId, speed, setSpeed
}) => {
    return (
        <div className="flex flex-col gap-10 h-full select-none">
            <div className="space-y-8">
                {/* Node Density */}
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Network Density</label>
                        <span className="text-xs font-mono font-bold text-brand-secondary bg-brand-secondary/10 px-2 py-0.5 rounded">{numNodes} Units</span>
                    </div>
                    <input
                        type="range" min="5" max="80" value={numNodes}
                        onChange={(e) => setNumNodes(Number(e.target.value))}
                        disabled={isRunning}
                        className="w-full h-1.5 bg-brand-primary rounded-full appearance-none cursor-pointer accent-brand-secondary"
                    />
                </div>

                {/* Logic Selection */}
                <div className="space-y-4">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Logic Selection</label>
                    <div className="grid grid-cols-1 gap-2.5">
                        {(['dijkstra', 'bellmanFord', 'aStar', 'bmssp'] as Algorithm[]).map((algo) => (
                            <button
                                key={algo}
                                onClick={() => setSelectedAlgorithm(algo)}
                                disabled={isRunning}
                                className={`text-left p-4 rounded-2xl border text-[11px] font-bold uppercase tracking-tight transition-all relative overflow-hidden group ${
                                    selectedAlgorithm === algo 
                                    ? 'bg-brand-secondary/20 border-brand-secondary text-brand-secondary shadow-[inset_0_0_15px_rgba(139,92,246,0.1)]' 
                                    : 'bg-white/5 border-white/5 text-slate-500 hover:border-white/20 hover:text-slate-300'
                                }`}
                            >
                                <span className="relative z-10">{algo.replace(/([A-Z])/g, ' $1')}</span>
                                {selectedAlgorithm === algo && (
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-brand-secondary rounded-full shadow-[0_0_8px_rgba(139,92,246,1)]"></div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
                
                {/* Speed Controls */}
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Speed</label>
                        <span className="text-xs font-mono font-bold text-brand-accent">{speed} MS</span>
                    </div>
                    <input
                        type="range" min="50" max="1200" step="50" value={speed}
                        onChange={(e) => setSpeed(Number(e.target.value))}
                        disabled={isRunning}
                        className="w-full h-1.5 bg-brand-primary rounded-full appearance-none cursor-pointer accent-brand-accent"
                    />
                </div>

                {/* Terminals Display */}
                <div className="grid grid-cols-2 gap-4">
                    <div className={`p-5 rounded-3xl border transition-all duration-700 ${startNodeId ? 'bg-brand-accent/10 border-brand-accent/40 shadow-[0_0_20px_rgba(16,185,129,0.05)]' : 'bg-white/5 border-white/5'}`}>
                        <p className="text-[9px] text-slate-500 font-bold uppercase mb-2 tracking-widest text-center">Source Node</p>
                        <p className={`font-mono text-xl font-extrabold text-center ${startNodeId ? 'text-brand-accent' : 'text-slate-700'}`}>{startNodeId ?? '--'}</p>
                    </div>
                    <div className={`p-5 rounded-3xl border transition-all duration-700 ${endNodeId ? 'bg-brand-danger/10 border-brand-danger/40 shadow-[0_0_20px_rgba(244,63,94,0.05)]' : 'bg-white/5 border-white/5'}`}>
                        <p className="text-[9px] text-slate-500 font-bold uppercase mb-2 tracking-widest text-center">Target Node</p>
                        <p className={`font-mono text-xl font-extrabold text-center ${endNodeId ? 'text-brand-danger' : 'text-slate-700'}`}>{endNodeId ?? '--'}</p>
                    </div>
                </div>
            </div>

            <div className="space-y-4 mt-auto">
                <ControlButton
                    onClick={runAlgorithm}
                    disabled={isRunning || !startNodeId || !endNodeId}
                    variant="primary"
                    className="h-16"
                >
                    {isRunning ? (
                        <div className="flex items-center gap-3">
                            <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            <span>Computing...</span>
                        </div>
                    ) : isFinished ? 'Task Complete' : 'Execute Traversal'}
                </ControlButton>
                
                <div className="grid grid-cols-2 gap-4">
                    <ControlButton onClick={generateGraph} disabled={isRunning} variant="secondary" className="py-3">
                        Regen Map
                    </ControlButton>
                    <ControlButton onClick={reset} disabled={isRunning} variant="danger" className="py-3">
                        Clear Cache
                    </ControlButton>
                </div>
            </div>

            <div className="p-6 bg-brand-primary/20 rounded-3xl border border-white/5 group-hover:border-white/10 transition-colors">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4">Operator Handbook</p>
                <div className="space-y-4 text-[11px] text-slate-400 font-medium leading-relaxed">
                    <p className="flex gap-4">
                        <span className="w-5 h-5 flex items-center justify-center bg-brand-secondary/20 text-brand-secondary rounded-lg font-bold">1</span>
                        Identify Source Terminal by interaction.
                    </p>
                    <p className="flex gap-4">
                        <span className="w-5 h-5 flex items-center justify-center bg-brand-secondary/20 text-brand-secondary rounded-lg font-bold">2</span>
                        Designate Target Terminal.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Controls;
