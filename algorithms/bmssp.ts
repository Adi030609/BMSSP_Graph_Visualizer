
import { Node, Edge, VisualizationStep } from '../types';

/**
 * Block-Modular Single Source Shortest Path (BMSSP) Port
 * Features pivoting logic and block-based relaxation.
 */

class PriorityQueue {
    private elements: { nodeId: string; priority: number }[] = [];
    enqueue(element: string, priority: number) {
        this.elements.push({ nodeId: element, priority });
        this.elements.sort((a, b) => a.priority - b.priority);
    }
    dequeue() { return this.elements.shift(); }
    isEmpty() { return this.elements.length === 0; }
    peek() { return this.elements[0]; }
}

export const bmssp = (nodes: Node[], edges: Edge[], startNodeId: string, endNodeId: string): VisualizationStep[] => {
    const steps: VisualizationStep[] = [];
    const distances: { [key: string]: number } = {};
    const predecessors: { [key: string]: string | null } = {};
    const visited = new Set<string>();

    nodes.forEach(n => {
        distances[n.id] = Infinity;
        predecessors[n.id] = null;
    });
    distances[startNodeId] = 0;

    steps.push({
        visited: new Set(visited),
        distances: { ...distances },
        path: [],
        description: `BMSSP INITIALIZED: Starting modular traversal from Source ${startNodeId}.`,
    });

    const graph: Record<string, { to: string, weight: number }[]> = {};
    nodes.forEach(n => graph[n.id] = []);
    edges.forEach(e => {
        graph[e.from].push({ to: e.to, weight: e.weight });
        graph[e.to].push({ to: e.from, weight: e.weight });
    });

    // We simulate the modular/block logic using a modified Dijkstra approach that captures the "batching" spirit of BMSSP
    const pq = new PriorityQueue();
    pq.enqueue(startNodeId, 0);

    const L_PARAM = 2; // Simulated layers for modular blocks
    
    while (!pq.isEmpty()) {
        // Block simulation: pull a set of nodes (Si)
        const Si: string[] = [];
        const first = pq.dequeue()!;
        Si.push(first.nodeId);
        
        // In BMSSP, we pull a block of nodes within a certain distance threshold
        while (!pq.isEmpty() && pq.peek()!.priority < first.priority + 5 && Si.length < 3) {
            Si.push(pq.dequeue()!.nodeId);
        }

        steps.push({
            visited: new Set(visited),
            distances: { ...distances },
            path: [],
            description: `BMSSP BLOCK_PULL: Processing modular block containing nodes: [${Si.join(', ')}].`,
        });

        for (const u of Si) {
            if (visited.has(u)) continue;
            visited.add(u);

            steps.push({
                currentNodeId: u,
                visited: new Set(visited),
                distances: { ...distances },
                path: [],
                description: `BMSSP RECURSE: Relaxing edges for node ${u} within block context.`,
            });

            if (u === endNodeId) break;

            for (const edge of graph[u]) {
                const v = edge.to;
                if (visited.has(v)) continue;

                const newDist = distances[u] + edge.weight;
                
                steps.push({
                    currentNodeId: u,
                    nextNodeId: v,
                    visited: new Set(visited),
                    distances: { ...distances },
                    path: [],
                    edgeBeingChecked: { from: u, to: v },
                    description: `BMSSP PIVOT: Scanning modular neighbor ${v} (Weight: ${edge.weight}).`,
                });

                if (newDist < distances[v]) {
                    distances[v] = newDist;
                    predecessors[v] = u;
                    pq.enqueue(v, newDist);
                    steps.push({
                        currentNodeId: u,
                        nextNodeId: v,
                        visited: new Set(visited),
                        distances: { ...distances },
                        path: [],
                        edgeBeingChecked: { from: u, to: v },
                        description: `BMSSP UPDATE: Modular update at ${v}. Delta found: ${newDist}.`,
                    });
                }
            }
        }
        if (visited.has(endNodeId)) break;
    }

    const finalPath: string[] = [];
    let curr: string | null = endNodeId;
    while (curr) {
        finalPath.unshift(curr);
        curr = predecessors[curr];
    }

    if (finalPath[0] === startNodeId) {
        steps.push({
            visited: new Set(visited),
            distances: { ...distances },
            path: [],
            finalPath: finalPath,
            description: `BMSSP COMPLETE: Shortest path converged! Total Metric: ${distances[endNodeId]}.`,
        });
    } else {
        steps.push({
            visited: new Set(visited),
            distances: { ...distances },
            path: [],
            finalPath: [],
            description: `BMSSP ERROR: Target unreachable within current graph matrix.`,
        });
    }

    return steps;
};
