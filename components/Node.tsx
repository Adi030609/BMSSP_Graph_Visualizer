
import React from 'react';
import { Node as NodeType } from '../types';

type NodeStatus = 'default' | 'start' | 'end' | 'visited' | 'current' | 'next' | 'path';

const statusConfigs: Record<NodeStatus, { circle: string; text: string; halo: string; glow: boolean; pulse?: boolean }> = {
    default: { circle: 'fill-slate-900 stroke-slate-700', text: 'fill-slate-500', halo: 'stroke-transparent', glow: false },
    start: { circle: 'fill-brand-accent stroke-white', text: 'fill-slate-950 font-black', halo: 'stroke-brand-accent/30', glow: true },
    end: { circle: 'fill-brand-danger stroke-white', text: 'fill-white font-black', halo: 'stroke-brand-danger/40 animate-pulse', glow: true },
    visited: { circle: 'fill-brand-info/20 stroke-brand-info/60', text: 'fill-brand-info', halo: 'stroke-transparent', glow: false },
    current: { circle: 'fill-brand-secondary stroke-white', text: 'fill-slate-950 font-black', halo: 'stroke-brand-secondary/50 animate-ping', glow: true },
    next: { circle: 'fill-slate-800 stroke-brand-secondary', text: 'fill-brand-secondary', halo: 'stroke-transparent', glow: false },
    path: { circle: 'fill-brand-accent stroke-white', text: 'fill-slate-950 font-black', halo: 'stroke-brand-accent shadow-[0_0_20px_#10b981]', glow: true, pulse: true },
};

const Node: React.FC<{ node: NodeType; status: NodeStatus; onClick: (id: string) => void; distance?: number; }> = ({ node, status, onClick, distance }) => {
    const config = statusConfigs[status] || statusConfigs.default;
    const radius = 15;

    return (
        <g
            transform={`translate(${node.x}, ${node.y})`}
            onClick={() => onClick(node.id)}
            className="cursor-pointer group select-none"
        >
            {/* Prismatic Energy Ring */}
            <circle
                r={radius + 10}
                className={`${config.halo} fill-transparent stroke-[1.5px] transition-all duration-700 ${config.pulse ? 'animate-pulse' : ''}`}
            />
            
            {/* Core Orb */}
            <circle
                r={radius}
                filter={config.glow ? 'url(#neon-glow)' : 'none'}
                className={`${config.circle} stroke-[2.5px] transition-all duration-500 group-hover:scale-125`}
            />
            
            <text
                textAnchor="middle"
                dy=".35em"
                className={`${config.text} text-[11px] font-extrabold font-mono pointer-events-none transition-all duration-500`}
            >
                {node.id}
            </text>
            
            {distance !== undefined && distance !== Infinity && status !== 'start' && (
                 <text
                    textAnchor="middle"
                    y={radius + 28}
                    className="fill-brand-secondary text-[10px] font-black font-mono tracking-tighter pointer-events-none drop-shadow-lg"
                >
                    {distance}
                </text>
            )}
        </g>
    );
};

export default Node;
