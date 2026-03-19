// ─── Dungeon Map Generator (Slay the Spire style) ──────────────────
// Generates a branching node map for each 5-floor act.

export const NODE_TYPE = Object.freeze({
  MONSTER: 'monster',
  CAMP: 'camp',
  SHOP: 'shop',
  UNKNOWN: 'unknown',
  GOLD_GOBLIN: 'gold_goblin',
  BOSS: 'boss',
  START: 'start',
});

const NODE_ICONS = {
  [NODE_TYPE.MONSTER]: '⚔️',
  [NODE_TYPE.CAMP]: '🏕️',
  [NODE_TYPE.SHOP]: '🪙',
  [NODE_TYPE.UNKNOWN]: '❓',
  [NODE_TYPE.GOLD_GOBLIN]: '👺',
  [NODE_TYPE.BOSS]: '💀',
  [NODE_TYPE.START]: '🚪',
};

export { NODE_ICONS };

// Weighted random node type selection
const NODE_WEIGHTS = [
  { type: NODE_TYPE.MONSTER, weight: 50 },
  { type: NODE_TYPE.CAMP, weight: 15 },
  { type: NODE_TYPE.SHOP, weight: 15 },
  { type: NODE_TYPE.UNKNOWN, weight: 15 },
  { type: NODE_TYPE.GOLD_GOBLIN, weight: 5 },
];

function rollNodeType() {
  const totalWeight = NODE_WEIGHTS.reduce((sum, w) => sum + w.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const { type, weight } of NODE_WEIGHTS) {
    roll -= weight;
    if (roll <= 0) return type;
  }
  return NODE_TYPE.MONSTER;
}

// ─── Map Node ───────────────────────────────────────────────────────

let nodeIdCounter = 0;

class MapNode {
  constructor(floor, position, type) {
    this.id = 'node_' + (nodeIdCounter++);
    this.floor = floor;         // 0-4 within act (0=start, 4=boss)
    this.position = position;   // 0, 1, or 2 (left, center, right)
    this.type = type;
    this.connections = [];       // IDs of nodes on next floor this connects to
    this.visited = false;
    this.current = false;
    this.revealed = type !== NODE_TYPE.UNKNOWN; // Unknown nodes hide their true type
    this.actualType = type === NODE_TYPE.UNKNOWN ? rollNodeType() : type;
    // For unknown: actualType is what it becomes when revealed
    if (this.actualType === NODE_TYPE.UNKNOWN) this.actualType = NODE_TYPE.MONSTER;
    if (this.actualType === NODE_TYPE.BOSS || this.actualType === NODE_TYPE.START) {
      this.actualType = NODE_TYPE.MONSTER;
    }
  }

  reveal() {
    if (this.type === NODE_TYPE.UNKNOWN) {
      this.type = this.actualType;
      this.revealed = true;
    }
  }
}

// ─── Map Generation ─────────────────────────────────────────────────

export function generateActMap(actNumber) {
  nodeIdCounter = actNumber * 100; // Unique IDs per act
  const floors = []; // floors[0] = start, floors[4] = boss

  // Floor 0: Single start node
  floors[0] = [new MapNode(0, 1, NODE_TYPE.START)];

  // Floors 1-3: 2-3 branching nodes
  for (let f = 1; f <= 3; f++) {
    const nodeCount = 2 + Math.floor(Math.random() * 2); // 2 or 3
    const nodes = [];
    for (let p = 0; p < nodeCount; p++) {
      const type = rollNodeType();
      nodes.push(new MapNode(f, p, type));
    }
    floors[f] = nodes;
  }

  // Floor 4: Single boss node
  floors[4] = [new MapNode(4, 1, NODE_TYPE.BOSS)];

  // Connect nodes between floors
  for (let f = 0; f < 4; f++) {
    const current = floors[f];
    const next = floors[f + 1];

    if (next.length === 1) {
      // All nodes connect to the single node (boss or start)
      current.forEach(node => {
        node.connections.push(next[0].id);
      });
    } else if (current.length === 1) {
      // Single node connects to all next nodes
      next.forEach(nextNode => {
        current[0].connections.push(nextNode.id);
      });
    } else {
      // Multiple to multiple: ensure every node has at least one connection
      // Each current node connects to 1-2 next nodes
      current.forEach((node, i) => {
        // Always connect to the nearest next node
        const nearestIdx = Math.min(i, next.length - 1);
        node.connections.push(next[nearestIdx].id);

        // Maybe connect to an adjacent node too (50% chance)
        if (Math.random() < 0.5) {
          const altIdx = nearestIdx + (Math.random() < 0.5 ? 1 : -1);
          if (altIdx >= 0 && altIdx < next.length && altIdx !== nearestIdx) {
            node.connections.push(next[altIdx].id);
          }
        }
      });

      // Ensure every next node has at least one incoming connection
      next.forEach(nextNode => {
        const hasIncoming = current.some(n => n.connections.includes(nextNode.id));
        if (!hasIncoming) {
          // Connect from nearest current node
          const nearestCurrent = current.reduce((best, n, idx) => {
            const dist = Math.abs(idx - next.indexOf(nextNode));
            return dist < best.dist ? { node: n, dist } : best;
          }, { node: current[0], dist: Infinity });
          nearestCurrent.node.connections.push(nextNode.id);
        }
      });
    }
  }

  return {
    actNumber,
    floors,
    allNodes: floors.flat(),
  };
}

// ─── Map Utilities ──────────────────────────────────────────────────

export function getNodeById(map, nodeId) {
  return map.allNodes.find(n => n.id === nodeId);
}

export function getAvailableNodes(map, currentNodeId) {
  if (!currentNodeId) {
    // No current node = start of act, return floor 0
    return map.floors[0];
  }
  const current = getNodeById(map, currentNodeId);
  if (!current) return [];
  return current.connections.map(id => getNodeById(map, id)).filter(Boolean);
}

export function getEnemyForNode(node, actNumber) {
  // Map node position + act to an enemy from the act's floor range
  if (node.type === NODE_TYPE.GOLD_GOBLIN) return 'gold_goblin';
  if (node.type === NODE_TYPE.BOSS) {
    const bossFloors = [5, 10, 15, 20];
    return null; // Boss is determined by floor in enemy.js
  }
  return null; // Regular enemy determined by floor in enemy.js
}
