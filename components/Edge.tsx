
import React from 'react';

interface EdgeProps {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    weight: number;
    isPath: boolean;
    isBeingChecked: boolean;
}

const Edge: React.FC<EdgeProps> = ({ x1, y1, x2, y2, weight, isPath, isBeingChecked }) => {
    const textX = (x1 + x2) / 2;
    const textY = (y1 + y2) / 2;
    
    let strokeColor = "stroke-slate-800/50";
    let strokeWidth = 1.5;
    let dashArray = "none";
    let filter = "none";
    let animate = false;

    if (isPath) {
        strokeColor = "stroke-brand-accent";
        strokeWidth = 3;
        filter = "url(#neon-glow)";
        animate = true;
    } else if (isBeingChecked) {
        strokeColor = "stroke-brand-secondary";
        strokeWidth = 2.5;
        dashArray = "4,4";
        animate = true;
    }

    return (
        <g className="group">
            {/* Hidden thicker line for hover area */}
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={15} />

            <line
                x1={x1} y1={y1}
                x2={x2} y2={y2}
                className={`${strokeColor} transition-all duration-700 ease-in-out`}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                filter={filter}
            />
            
            {animate && (
                <line
                    x1={x1} y1={y1}
                    x2={x2} y2={y2}
                    className={`${strokeColor} opacity-50`}
                    strokeWidth={strokeWidth}
                    strokeDasharray="4,12"
                >
                    <animate attributeName="stroke-dashoffset" from="16" to="0" dur="0.5s" repeatCount="indefinite" />
                </line>
            )}

             <g transform={`translate(${textX}, ${textY})`}>
                <rect
                    x="-12" y="-10" width="24" height="20"
                    rx="6"
                    className={`${isPath ? 'fill-brand-accent/20' : 'fill-slate-900/40'} backdrop-blur-sm transition-colors duration-500`}
                />
                <text
                    textAnchor="middle"
                    dy=".35em"
                    className={`text-[10px] font-bold font-mono transition-all duration-700 select-none ${isPath ? 'fill-brand-accent' : 'fill-slate-600'}`}
                >
                    {weight}
                </text>
            </g>
        </g>
    );
};

export default Edge;
