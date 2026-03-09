
import React, { useMemo } from 'react';
import { Node as NodeType, Edge as EdgeType, VisualizationStep } from '../types';
import Node from './Node';
import Edge from './Edge';

interface GraphVisualizerProps {
    nodes: NodeType[];
    edges: EdgeType[];
    onNodeClick: (nodeId: string) => void;
    startNodeId: string | null;
    endNodeId: string | null;
    visualizationStep: VisualizationStep | null;
    isFinished: boolean;
}

const GraphVisualizer: React.FC<GraphVisualizerProps> = ({
    nodes, edges, onNodeClick, startNodeId, endNodeId, visualizationStep, isFinished
}) => {
    const nodeMap = useMemo(() => {
        return new Map(nodes.map(node => [node.id, node]));
    }, [nodes]);
    
    const pathEdges = useMemo(() => {
        if (!visualizationStep) return new Set();
        const path = isFinished ? visualizationStep.finalPath : visualizationStep.path;
        if (!path || path.length < 2) return new Set();
        const edgeSet = new Set<string>();
        for (let i = 0; i < path.length - 1; i++) {
            edgeSet.add(`${path[i]}-${path[i + 1]}`);
            edgeSet.add(`${path[i + 1]}-${path[i]}`);
        }
        return edgeSet;
    }, [visualizationStep, isFinished]);

    return (
        <div className="w-full h-full glass rounded-3xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.5)] relative overflow-hidden group">
            <svg width="100%" height="100%" className="transition-transform duration-1000">
                <defs>
                    <filter id="neon-glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                        <feMerge>
                            <feMergeNode in="coloredBlur"/>
                            <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                    </filter>
                    
                    <linearGradient id="edge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.2" />
                    </linearGradient>

                    <pattern id="dot-grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                        <circle cx="2" cy="2" r="1" fill="#ffffff" fillOpacity="0.05" />
                    </pattern>
                </defs>
                
                <rect width="100%" height="100%" fill="url(#dot-grid)" />

                {edges.map((edge, index) => {
                    const fromNode = nodeMap.get(edge.from);
                    const toNode = nodeMap.get(edge.to);
                    if (!fromNode || !toNode) return null;

                    const isPath = pathEdges.has(`${edge.from}-${edge.to}`);
                    const isEdgeBeingChecked = visualizationStep?.edgeBeingChecked?.from === edge.from && visualizationStep?.edgeBeingChecked?.to === edge.to;

                    return (
                        <Edge
                            key={`${edge.from}-${edge.to}-${index}`}
                            x1={fromNode.x} y1={fromNode.y}
                            x2={toNode.x} y2={toNode.y}
                            weight={edge.weight}
                            isPath={isPath}
                            isBeingChecked={isEdgeBeingChecked}
                        />
                    );
                })}
                {nodes.map(node => {
                    let status = 'default';
                    if (node.id === startNodeId) status = 'start';
                    else if (node.id === endNodeId) status = 'end';
                    else if (isFinished && visualizationStep?.finalPath?.includes(node.id)) status = 'path';
                    else if (visualizationStep?.currentNodeId === node.id) status = 'current';
                    else if (visualizationStep?.visited.has(node.id)) status = 'visited';
                    else if (visualizationStep?.nextNodeId === node.id) status = 'next';

                    return (
                        <Node
                            key={node.id}
                            node={node}
                            status={status as any}
                            onClick={onNodeClick}
                            distance={visualizationStep?.distances[node.id]}
                        />
                    );
                })}
            </svg>
        </div>
    );
};

export default GraphVisualizer;
