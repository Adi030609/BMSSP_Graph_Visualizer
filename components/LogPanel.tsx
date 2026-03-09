
import React, { useEffect, useRef } from 'react';

interface LogPanelProps {
    logs: string[];
}

const LogPanel: React.FC<LogPanelProps> = ({ logs }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <div 
            ref={scrollRef}
            className="flex-1 bg-black/40 rounded-lg p-3 overflow-y-auto font-mono text-[11px] border border-brand-primary shadow-inner custom-scrollbar"
        >
            {logs.length === 0 ? (
                <p className="text-gray-600 italic">Waiting for execution...</p>
            ) : (
                <div className="space-y-1.5">
                    {logs.map((log, index) => (
                        <div key={index} className="flex gap-2 animate-in fade-in slide-in-from-left-2 duration-300">
                            <span className="text-brand-accent opacity-50 select-none">[{index + 1}]</span>
                            <p className="text-gray-300 leading-tight">
                                {log}
                            </p>
                        </div>
                    ))}
                    {logs.length > 0 && <div className="h-4 w-1 bg-brand-accent animate-pulse mt-2" />}
                </div>
            )}
            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #0f3460;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #53a8b6;
                }
            `}</style>
        </div>
    );
};

export default LogPanel;
