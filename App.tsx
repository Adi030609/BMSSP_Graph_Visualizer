
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Node, Edge, Algorithm, VisualizationStep } from './types';
import Controls from './components/Controls';
import GraphVisualizer from './components/GraphVisualizer';
import { dijkstra } from './algorithms/dijkstra';
import { bellmanFord } from './algorithms/bellmanFord';
import { aStar } from './algorithms/aStar';
import { bmssp } from './algorithms/bmssp';
import ExecutionJournal from './components/ExecutionJournal';

const App: React.FC = () => {
    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);
    const [numNodes, setNumNodes] = useState<number>(20);
    const [startNodeId, setStartNodeId] = useState<string | null>(null);
    const [endNodeId, setEndNodeId] = useState<string | null>(null);
    const [selectedAlgorithm, setSelectedAlgorithm] = useState<Algorithm>('dijkstra');
    const [isRunning, setIsRunning] = useState<boolean>(false);
    const [isFinished, setIsFinished] = useState<boolean>(false);
    const [visualizationSteps, setVisualizationSteps] = useState<VisualizationStep[]>([]);
    const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
    const [executionTime, setExecutionTime] = useState<number | null>(null);
    const [speed, setSpeed] = useState<number>(400);

    const [leftWidth, setLeftWidth] = useState(320);
    const [rightWidth, setRightWidth] = useState(400);
    const isResizingLeft = useRef(false);
    const isResizingRight = useRef(false);

    const animationFrameId = useRef<number | null>(null);
    const lastUpdateTime = useRef<number>(0);

    const generateGraph = useCallback(() => {
        const newNodes: Node[] = [];
        const newEdges: Edge[] = [];
        const width = window.innerWidth - leftWidth - rightWidth - 100;
        const height = window.innerHeight - 140;

        for (let i = 0; i < numNodes; i++) {
            newNodes.push({
                id: i.toString(),
                x: Math.random() * (width - 80) + 40,
                y: Math.random() * (height - 80) + 40,
            });
        }

        for (let i = 0; i < numNodes; i++) {
            const numEdges = Math.floor(Math.random() * 2) + 1;
            for (let j = 0; j < numEdges; j++) {
                let targetNode = Math.floor(Math.random() * numNodes);
                if (targetNode === i) targetNode = (targetNode + 1) % numNodes;

                if (!newEdges.some(e => (e.from === i.toString() && e.to === targetNode.toString()) || (e.from === targetNode.toString() && e.to === i.toString()))) {
                    const weight = Math.floor(Math.random() * 10) + 1;
                    newEdges.push({ from: i.toString(), to: targetNode.toString(), weight });
                }
            }
        }
        
        setNodes(newNodes);
        setEdges(newEdges);
        setStartNodeId(null);
        setEndNodeId(null);
        resetVisualization();
    }, [numNodes, leftWidth, rightWidth]);

    useEffect(() => {
        generateGraph();
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (isResizingLeft.current) setLeftWidth(Math.max(260, Math.min(e.clientX, 450)));
            if (isResizingRight.current) {
                const newWidth = window.innerWidth - e.clientX;
                setRightWidth(Math.max(300, Math.min(newWidth, 600)));
            }
        };
        const handleMouseUp = () => {
            isResizingLeft.current = false;
            isResizingRight.current = false;
            document.body.style.cursor = 'default';
        };
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    const resetVisualization = () => {
        setIsRunning(false);
        setIsFinished(false);
        setVisualizationSteps([]);
        setCurrentStepIndex(0);
        setExecutionTime(null);
        if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
            animationFrameId.current = null;
        }
    };
    
    const runAlgorithm = useCallback(() => {
        if (!startNodeId || !endNodeId) return;
        resetVisualization();

        const startTime = performance.now();
        let steps: VisualizationStep[] = [];
        switch (selectedAlgorithm) {
            case 'dijkstra': steps = dijkstra(nodes, edges, startNodeId, endNodeId); break;
            case 'bellmanFord': steps = bellmanFord(nodes, edges, startNodeId, endNodeId); break;
            case 'aStar': steps = aStar(nodes, edges, startNodeId, endNodeId); break;
            case 'bmssp': steps = bmssp(nodes, edges, startNodeId, endNodeId); break;
        }
        const endTime = performance.now();

        setExecutionTime(endTime - startTime);
        setVisualizationSteps(steps);
        setIsRunning(true);
    }, [startNodeId, endNodeId, selectedAlgorithm, nodes, edges]);

    const animate = useCallback((timestamp: number) => {
        if (!isRunning) return;
        if (timestamp - lastUpdateTime.current > speed) {
            lastUpdateTime.current = timestamp;
            setCurrentStepIndex(prev => {
                const nextStep = prev + 1;
                if (nextStep >= visualizationSteps.length) {
                    setIsRunning(false);
                    setIsFinished(true);
                    return prev;
                }
                return nextStep;
            });
        }
        animationFrameId.current = requestAnimationFrame(animate);
    }, [isRunning, speed, visualizationSteps.length]);

    useEffect(() => {
        if (isRunning && visualizationSteps.length > 0) {
            lastUpdateTime.current = performance.now();
            animationFrameId.current = requestAnimationFrame(animate);
        } else if (!isRunning && animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
            animationFrameId.current = null;
        }
    }, [isRunning, visualizationSteps, animate]);

    const handleNodeClick = useCallback((nodeId: string) => {
        if (isRunning) return;
        if (!startNodeId) setStartNodeId(nodeId);
        else if (!endNodeId) {
            if (nodeId !== startNodeId) setEndNodeId(nodeId);
        } else {
            setStartNodeId(nodeId);
            setEndNodeId(null);
        }
    }, [isRunning, startNodeId, endNodeId]);

    const currentLogs = visualizationSteps.slice(0, currentStepIndex + 1);

    return (
        <div className="flex flex-col h-screen font-sans bg-brand-bg text-brand-text overflow-hidden relative selection:bg-brand-secondary/40">
            <div className="absolute inset-0 noise"></div>
            
            {/* PRISMATIC BACKGROUND ORBS */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-5%] left-[5%] w-[45%] h-[45%] bg-brand-secondary/15 rounded-full blur-[140px] animate-pulse-glow"></div>
                <div className="absolute bottom-[-5%] right-[5%] w-[45%] h-[45%] bg-brand-accent/15 rounded-full blur-[140px] animate-pulse-glow" style={{ animationDelay: '1.5s' }}></div>
                <div className="absolute top-[20%] right-[20%] w-[30%] h-[30%] bg-brand-info/10 rounded-full blur-[100px] animate-pulse-glow" style={{ animationDelay: '3s' }}></div>
            </div>

            {/* NEON HEADER */}
            <header className="h-16 flex items-center justify-between px-10 z-40 glass border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gradient-to-tr from-brand-secondary via-brand-info to-brand-accent rounded-xl flex items-center justify-center shadow-[0_0_25px_rgba(139,92,246,0.4)] group overflow-hidden">
                        <div className="w-full h-full flex items-center justify-center transition-transform duration-500 group-hover:rotate-90">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" /></svg>
                        </div>
                    </div>
                    <div>
                        <h1 className="text-xl font-extrabold tracking-tight text-white uppercase flex items-center gap-2">
                            Graph <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-secondary to-brand-info">Visualizer</span>
                        </h1>
                    </div>
                </div>

                <div className="flex gap-12 items-center">
                    <div className="hidden md:flex flex-col items-end">
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none mb-1">Active Algorithm</p>
                        <p className="text-sm font-mono font-bold text-brand-secondary uppercase flex items-center gap-2">
                            {selectedAlgorithm}
                            <span className="w-1 h-1 bg-brand-secondary rounded-full"></span>
                        </p>
                    </div>
                    <div className="h-8 w-px bg-white/10"></div>
                    <div className="flex items-center gap-3 bg-white/5 px-4 py-1.5 rounded-full border border-white/5">
                        <div className={`w-2.5 h-2.5 rounded-full ${isRunning ? 'bg-brand-accent animate-pulse shadow-[0_0_12px_#10b981]' : 'bg-slate-700'}`}></div>
                        <span className="text-[11px] font-bold uppercase tracking-widest text-slate-300">
                            {isRunning ? 'Processing...' : 'Awaiting Task'}
                        </span>
                    </div>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden relative z-10">
                {/* LEFT: Controls */}
                <aside 
                    style={{ width: leftWidth }}
                    className="glass border-r border-white/5 flex flex-col gap-6 p-8 relative group transition-all"
                >
                    <Controls
                        numNodes={numNodes} setNumNodes={setNumNodes}
                        selectedAlgorithm={selectedAlgorithm} setSelectedAlgorithm={setSelectedAlgorithm}
                        startNodeId={startNodeId} setStartNodeId={setStartNodeId}
                        endNodeId={endNodeId} setEndNodeId={setEndNodeId}
                        nodes={nodes} generateGraph={generateGraph}
                        runAlgorithm={runAlgorithm} reset={resetVisualization}
                        isRunning={isRunning} isFinished={isFinished}
                        speed={speed} setSpeed={setSpeed}
                    />
                    <div 
                        onMouseDown={() => { isResizingLeft.current = true; document.body.style.cursor = 'col-resize'; }}
                        className="absolute top-0 -right-1 w-2 h-full cursor-col-resize hover:bg-brand-secondary/30 transition-all z-50 group"
                    >
                        <div className="h-full w-[2px] bg-white/0 group-hover:bg-brand-secondary/50 mx-auto transition-colors"></div>
                    </div>
                </aside>

                {/* CENTER: Visualization */}
                <main className="flex-1 p-8 relative flex flex-col">
                    <div className="flex-1 min-h-0">
                        <GraphVisualizer
                            nodes={nodes} edges={edges}
                            onNodeClick={handleNodeClick}
                            startNodeId={startNodeId} endNodeId={endNodeId}
                            visualizationStep={visualizationSteps[currentStepIndex]}
                            isFinished={isFinished}
                        />
                    </div>
                </main>

                {/* RIGHT: Journal */}
                <aside 
                    style={{ width: rightWidth }}
                    className="glass border-l border-white/5 flex flex-col z-30 relative shadow-[-20px_0_50px_rgba(0,0,0,0.4)]"
                >
                    <div 
                        onMouseDown={() => { isResizingRight.current = true; document.body.style.cursor = 'col-resize'; }}
                        className="absolute top-0 -left-1 w-2 h-full cursor-col-resize hover:bg-brand-secondary/30 transition-all z-50 group"
                    >
                        <div className="h-full w-[2px] bg-white/0 group-hover:bg-brand-secondary/50 mx-auto transition-colors"></div>
                    </div>
                    <ExecutionJournal 
                        steps={currentLogs} 
                        isFinished={isFinished}
                        isRunning={isRunning}
                        executionTime={executionTime}
                    />
                </aside>
            </div>
        </div>
    );
};

export default App;
