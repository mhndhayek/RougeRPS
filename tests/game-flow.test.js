import { describe, it, expect } from './framework.js';
import { Game } from '../js/game.js';
import { STATE, GAME_CONFIG } from '../js/constants.js';

// ─── Game - Constructor ─────────────────────────────────────────────

describe('Game - Constructor', () => {
  it('should initialize with MENU state', () => {
    const game = new Game();
    expect(game.state).toBe(STATE.MENU);
  });

  it('should have a player instance', () => {
    const game = new Game();
    expect(game.player).toBeTruthy();
  });

  it('should have null enemy', () => {
    const game = new Game();
    expect(game.enemy).toBeNull();
  });
});

// ─── Game - State Management ────────────────────────────────────────

describe('Game - State Management', () => {
  it('setState should change state', () => {
    const game = new Game();
    game.setState(STATE.SHOP);
    expect(game.state).toBe(STATE.SHOP);
  });

  it('setState should call onStateChange callback', () => {
    const game = new Game();
    let calledWith = null;
    game.onStateChange = (s) => { calledWith = s; };
    game.setState(STATE.BATTLE_INTRO);
    expect(calledWith).toBe(STATE.BATTLE_INTRO);
  });
});

// ─── Game - Shop ────────────────────────────────────────────────────

describe('Game - Shop', () => {
  it('openShop should set state to SHOP and populate shopItems', () => {
    const game = new Game();
    game.openShop();
    expect(game.state).toBe(STATE.SHOP);
    expect(game.shopItems.length).toBeGreaterThan(0);
  });

  it('purchaseShopItem should return null when not in SHOP state', () => {
    const game = new Game();
    const result = game.purchaseShopItem(0);
    expect(result).toBeNull();
  });

  it('purchaseShopItem should deduct gold on valid purchase', () => {
    const game = new Game();
    game.state = STATE.SHOP;
    game.player.gold = 200;
    game.shopItems = [
      { id: 'heal_potion', name: 'Heal Potion', cost: 15, effect: { type: 'heal', value: 20 } },
    ];

    const goldBefore = game.player.gold;
    const result = game.purchaseShopItem(0);
    expect(result).not.toBeNull();
    expect(game.player.gold).toBeLessThan(goldBefore);
  });
});

// ─── Game - Camp ────────────────────────────────────────────────────

describe('Game - Camp', () => {
  it('campRest should heal player', () => {
    const game = new Game();
    game.state = STATE.CAMP;
    // Damage the player first
    game.player.hp = Math.floor(game.player.maxHp * 0.5);
    const hpBefore = game.player.hp;

    // campRest calls onNodeCleared which needs dungeonMap; stub it
    game.onNodeCleared = () => {};
    game.campRest();

    expect(game.player.hp).toBeGreaterThan(hpBefore);
  });

  it('campRemoveCard should remove a card', () => {
    const game = new Game();
    game.state = STATE.CAMP;
    // Give the player a card
    game.player.addCard({ id: 'shield', name: 'Shield', effect: { type: 'shield', value: 10 } });
    expect(game.player.cards.length).toBe(1);

    // Stub onNodeCleared to avoid dungeon map dependency
    game.onNodeCleared = () => {};
    game.campRemoveCard(0);

    expect(game.player.cards.length).toBe(0);
  });
});

// ─── Game - Equipment Swap ──────────────────────────────────────────

describe('Game - Equipment Swap', () => {
  it('equipSwapAccept should equip pending item', () => {
    const game = new Game();
    const item = { id: 'iron_helm', name: 'Iron Helm', slot: 'helmet', bonuses: { bonusDefense: 3 } };
    game.pendingEquipSwap = item;

    // Stub resolvePostRound to avoid localStorage / DOM dependency
    game.resolvePostRound = () => {};
    game.equipSwapAccept();

    expect(game.player.equipment.helmet).not.toBeNull();
    expect(game.player.equipment.helmet.id).toBe('iron_helm');
    expect(game.pendingEquipSwap).toBeNull();
  });

  it('equipSwapDecline should clear pendingEquipSwap', () => {
    const game = new Game();
    const item = { id: 'iron_helm', name: 'Iron Helm', slot: 'helmet', bonuses: { bonusDefense: 3 } };
    game.pendingEquipSwap = item;

    // Stub resolvePostRound to avoid localStorage / DOM dependency
    game.resolvePostRound = () => {};
    game.equipSwapDecline();

    expect(game.pendingEquipSwap).toBeNull();
    expect(game.player.equipment.helmet).toBeNull();
  });
});
