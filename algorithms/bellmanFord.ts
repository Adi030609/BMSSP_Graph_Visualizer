
import { Node, Edge, VisualizationStep } from '../types';

export const bellmanFord = (nodes: Node[], edges: Edge[], startNodeId: string, endNodeId: string): VisualizationStep[] => {
    const steps: VisualizationStep[] = [];
    const distances: { [key: string]: number } = {};
    const predecessors: { [key: string]: string | null } = {};

    nodes.forEach(node => {
        distances[node.id] = Infinity;
        predecessors[node.id] = null;
    });

    distances[startNodeId] = 0;
    
    steps.push({
        visited: new Set(),
        distances: { ...distances },
        path: [],
        description: `Starting Bellman-Ford. Initializing distances. Start node (${startNodeId}) is 0.`,
    });

    for (let i = 0; i < nodes.length - 1; i++) {
        let updated = false;
        steps.push({
            visited: new Set(),
            distances: { ...distances },
            path: [],
            description: `Iteration ${i + 1} of ${nodes.length - 1}. Relaxing all edges.`,
        });
        
        for (const edge of edges) {
            steps.push({
                visited: new Set(),
                distances: { ...distances },
                path: [],
                edgeBeingChecked: { from: edge.from, to: edge.to },
                description: `Relaxing edge ${edge.from} -> ${edge.to}.`,
            });
            if (distances[edge.from] + edge.weight < distances[edge.to]) {
                distances[edge.to] = distances[edge.from] + edge.weight;
                predecessors[edge.to] = edge.from;
                updated = true;
                steps.push({
                    visited: new Set(),
                    distances: { ...distances },
                    path: [],
                    edgeBeingChecked: { from: edge.from, to: edge.to },
                    description: `Updated distance to ${edge.to} to ${distances[edge.to]}.`,
                });
            }
            // Also check the other direction for undirected graphs
            if (distances[edge.to] + edge.weight < distances[edge.from]) {
                distances[edge.from] = distances[edge.to] + edge.weight;
                predecessors[edge.from] = edge.to;
                updated = true;
                steps.push({
                    visited: new Set(),
                    distances: { ...distances },
                    path: [],
                    edgeBeingChecked: { from: edge.to, to: edge.from },
                    description: `Updated distance to ${edge.from} to ${distances[edge.from]}.`,
                });
            }
        }
        if (!updated) break; // Optimization
    }

    // Check for negative weight cycles (not strictly necessary for this visualization but good practice)
    
    const finalPath: string[] = [];
    let currentNode: string | null = endNodeId;
    while (currentNode) {
        finalPath.unshift(currentNode);
        currentNode = predecessors[currentNode];
    }

     if (finalPath[0] === startNodeId) {
         steps.push({
            visited: new Set(nodes.map(n => n.id)), // Mark all as visited
            distances: { ...distances },
            path: [],
            finalPath: finalPath,
            description: `Path found! Total distance: ${distances[endNodeId]}.`,
        });
    } else {
         steps.push({
            visited: new Set(nodes.map(n => n.id)),
            distances: { ...distances },
            path: [],
            finalPath: [],
            description: `No path found from ${startNodeId} to ${endNodeId}.`,
        });
    }

    return steps;
};
