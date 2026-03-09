
import { Node, Edge, VisualizationStep } from '../types';

class PriorityQueue {
    private elements: { nodeId: string; priority: number }[] = [];

    enqueue(element: string, priority: number) {
        this.elements.push({ nodeId: element, priority });
        this.elements.sort((a, b) => a.priority - b.priority);
    }

    dequeue() {
        return this.elements.shift();
    }

    isEmpty() {
        return this.elements.length === 0;
    }
}

export const dijkstra = (nodes: Node[], edges: Edge[], startNodeId: string, endNodeId: string): VisualizationStep[] => {
    const steps: VisualizationStep[] = [];
    const distances: { [key: string]: number } = {};
    const predecessors: { [key: string]: string | null } = {};
    const pq = new PriorityQueue();
    const visited = new Set<string>();

    nodes.forEach(node => {
        distances[node.id] = Infinity;
        predecessors[node.id] = null;
    });

    distances[startNodeId] = 0;
    pq.enqueue(startNodeId, 0);

    steps.push({
        visited: new Set(visited),
        distances: { ...distances },
        path: [],
        description: `Starting Dijkstra's. Initializing all distances to Infinity, except for the start node (${startNodeId}) which is 0.`,
    });

    while (!pq.isEmpty()) {
        const { nodeId: u } = pq.dequeue()!;
        
        if (visited.has(u)) continue;
        visited.add(u);

        steps.push({
            currentNodeId: u,
            visited: new Set(visited),
            distances: { ...distances },
            path: [],
            description: `Visiting node ${u}.`,
        });

        if (u === endNodeId) {
            break;
        }

        const neighbors = edges.filter(edge => edge.from === u || edge.to === u);

        for (const edge of neighbors) {
            const v = edge.from === u ? edge.to : edge.from;
            if (visited.has(v)) continue;

            steps.push({
                currentNodeId: u,
                nextNodeId: v,
                visited: new Set(visited),
                distances: { ...distances },
                path: [],
                edgeBeingChecked: { from: u, to: v },
                description: `Checking edge from ${u} to ${v} with weight ${edge.weight}.`,
            });

            const newDist = distances[u] + edge.weight;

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
                    description: `Found a shorter path to ${v}. New distance: ${newDist}.`,
                });
            }
        }
    }

    const finalPath: string[] = [];
    let currentNode: string | null = endNodeId;
    while (currentNode) {
        finalPath.unshift(currentNode);
        currentNode = predecessors[currentNode];
    }
    
    if (finalPath[0] === startNodeId) {
         steps.push({
            visited: new Set(visited),
            distances: { ...distances },
            path: [],
            finalPath: finalPath,
            description: `Path found! Total distance: ${distances[endNodeId]}.`,
        });
    } else {
         steps.push({
            visited: new Set(visited),
            distances: { ...distances },
            path: [],
            finalPath: [],
            description: `No path found from ${startNodeId} to ${endNodeId}.`,
        });
    }

    return steps;
};
