
export interface Node {
    id: string;
    x: number;
    y: number;
}

export interface Edge {
    from: string;
    to: string;
    weight: number;
}

export type Algorithm = 'dijkstra' | 'bellmanFord' | 'aStar' | 'bmssp';

export interface VisualizationStep {
    currentNodeId?: string;
    nextNodeId?: string;
    visited: Set<string>;
    distances: { [nodeId: string]: number };
    path: string[];
    description: string;
    finalPath?: string[];
    edgeBeingChecked?: { from: string; to: string; };
}
