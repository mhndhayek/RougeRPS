import { describe, it, expect } from './framework.js';
import { generateActMap, getNodeById, getAvailableNodes, NODE_TYPE } from '../js/dungeon-map.js';

describe('Dungeon Map - Generation', () => {
  it('should generate a map with 5 floors (floors[0] through floors[4])', () => {
    const map = generateActMap(1);
    expect(map.floors.length).toBe(5);
    expect(map.floors[0]).toBeTruthy();
    expect(map.floors[1]).toBeTruthy();
    expect(map.floors[2]).toBeTruthy();
    expect(map.floors[3]).toBeTruthy();
    expect(map.floors[4]).toBeTruthy();
  });

  it('should have exactly 1 start node on floor 0', () => {
    const map = generateActMap(1);
    expect(map.floors[0].length).toBe(1);
    expect(map.floors[0][0].type).toBe(NODE_TYPE.START);
  });

  it('should have exactly 1 boss node on floor 4', () => {
    const map = generateActMap(1);
    expect(map.floors[4].length).toBe(1);
    expect(map.floors[4][0].type).toBe(NODE_TYPE.BOSS);
  });

  it('should have 2-3 nodes on middle floors (1-3)', () => {
    const map = generateActMap(1);
    for (let f = 1; f <= 3; f++) {
      expect(map.floors[f].length).toBeGreaterThanOrEqual(2);
      expect(map.floors[f].length).toBeLessThanOrEqual(3);
    }
  });

  it('should give all nodes an id property', () => {
    const map = generateActMap(1);
    for (const node of map.allNodes) {
      expect(node.id).toBeTruthy();
    }
  });

  it('should have allNodes array containing all nodes', () => {
    const map = generateActMap(1);
    let totalFromFloors = 0;
    for (let f = 0; f < 5; f++) {
      totalFromFloors += map.floors[f].length;
    }
    expect(map.allNodes.length).toBe(totalFromFloors);
  });
});

describe('Dungeon Map - Node Connections', () => {
  it('should connect start node to floor 1 nodes', () => {
    const map = generateActMap(2);
    const startNode = map.floors[0][0];
    expect(startNode.connections.length).toBeGreaterThanOrEqual(1);
    for (const connId of startNode.connections) {
      const target = getNodeById(map, connId);
      expect(target.floor).toBe(1);
    }
  });

  it('should connect all floor 1-3 nodes to the next floor', () => {
    const map = generateActMap(2);
    for (let f = 1; f <= 3; f++) {
      for (const node of map.floors[f]) {
        expect(node.connections.length).toBeGreaterThanOrEqual(1);
        for (const connId of node.connections) {
          const target = getNodeById(map, connId);
          expect(target.floor).toBe(f + 1);
        }
      }
    }
  });

  it('should give boss node no connections (floor 4 is last)', () => {
    const map = generateActMap(2);
    const bossNode = map.floors[4][0];
    expect(bossNode.connections.length).toBe(0);
  });
});

describe('Dungeon Map - Utilities', () => {
  it('should find nodes by id with getNodeById', () => {
    const map = generateActMap(3);
    const firstNode = map.allNodes[0];
    const found = getNodeById(map, firstNode.id);
    expect(found.id).toBe(firstNode.id);
    expect(found.type).toBe(firstNode.type);
  });

  it('should return undefined for non-existent id', () => {
    const map = generateActMap(3);
    const found = getNodeById(map, 'node_doesnotexist');
    expect(found).toBe(undefined);
  });

  it('should return floor 0 when currentNodeId is null', () => {
    const map = generateActMap(3);
    const available = getAvailableNodes(map, null);
    expect(available.length).toBe(1);
    expect(available[0].type).toBe(NODE_TYPE.START);
  });

  it('should return connected nodes for start node id', () => {
    const map = generateActMap(3);
    const startNode = map.floors[0][0];
    const available = getAvailableNodes(map, startNode.id);
    expect(available.length).toBe(startNode.connections.length);
    for (const node of available) {
      expect(startNode.connections).toContain(node.id);
    }
  });
});
