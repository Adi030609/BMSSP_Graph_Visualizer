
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

const heuristic = (nodeA: Node, nodeB: Node) => {
    // Euclidean distance heuristic
    return Math.sqrt(Math.pow(nodeA.x - nodeB.x, 2) + Math.pow(nodeA.y - nodeB.y, 2)) / 10;
};

export const aStar = (nodes: Node[], edges: Edge[], startNodeId: string, endNodeId: string): VisualizationStep[] => {
    const steps: VisualizationStep[] = [];
    const nodeMap = new Map(nodes.map(node => [node.id, node]));
    const startNode = nodeMap.get(startNodeId)!;
    const endNode = nodeMap.get(endNodeId)!;

    const openSet = new PriorityQueue();
    openSet.enqueue(startNodeId, 0);

    const cameFrom: { [key: string]: string | null } = {};
    
    const gScore: { [key: string]: number } = {};
    nodes.forEach(node => gScore[node.id] = Infinity);
    gScore[startNodeId] = 0;

    const fScore: { [key: string]: number } = {};
    nodes.forEach(node => fScore[node.id] = Infinity);
    fScore[startNodeId] = heuristic(startNode, endNode);
    
    const visited = new Set<string>();

    steps.push({
        visited: new Set(),
        distances: { ...gScore },
        path: [],
        description: `Starting A*. Initializing scores.`,
    });

    while (!openSet.isEmpty()) {
        const { nodeId: currentId } = openSet.dequeue()!;

        if (currentId === endNodeId) {
            const finalPath: string[] = [];
            let current: string | null = endNodeId;
            while (current) {
                finalPath.unshift(current);
                current = cameFrom[current];
            }
            steps.push({
                visited: new Set(visited),
                distances: { ...gScore },
                path: [],
                finalPath: finalPath,
                description: `Path found! Total cost: ${gScore[endNodeId].toFixed(2)}.`,
            });
            return steps;
        }

        visited.add(currentId);
        steps.push({
            currentNodeId: currentId,
            visited: new Set(visited),
            distances: { ...gScore },
            path: [],
            description: `Visiting node ${currentId}.`,
        });

        const neighbors = edges.filter(edge => edge.from === currentId || edge.to === currentId);

        for (const edge of neighbors) {
            const neighborId = edge.from === currentId ? edge.to : edge.from;
            const neighborNode = nodeMap.get(neighborId)!;
            const tentativeGScore = gScore[currentId] + edge.weight;

             steps.push({
                currentNodeId: currentId,
                nextNodeId: neighborId,
                visited: new Set(visited),
                distances: { ...gScore },
                path: [],
                edgeBeingChecked: { from: currentId, to: neighborId },
                description: `Checking neighbor ${neighborId}.`,
            });

            if (tentativeGScore < gScore[neighborId]) {
                cameFrom[neighborId] = currentId;
                gScore[neighborId] = tentativeGScore;
                fScore[neighborId] = gScore[neighborId] + heuristic(neighborNode, endNode);
                openSet.enqueue(neighborId, fScore[neighborId]);

                 steps.push({
                    currentNodeId: currentId,
                    nextNodeId: neighborId,
                    visited: new Set(visited),
                    distances: { ...gScore },
                    path: [],
                    edgeBeingChecked: { from: currentId, to: neighborId },
                    description: `Found better path to ${neighborId}. New g-score: ${gScore[neighborId].toFixed(2)}.`,
                });
            }
        }
    }
    
    steps.push({
        visited: new Set(visited),
        distances: { ...gScore },
        path: [],
        finalPath: [],
        description: `No path found from ${startNodeId} to ${endNodeId}.`,
    });

    return steps;
};
