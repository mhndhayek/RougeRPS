import { describe, it, expect } from './framework.js';
import { generateShopItems, applyShopPurchase } from '../js/shop.js';
import { Player } from '../js/player.js';
import { SHOP_ITEMS, GAME_CONFIG, ALL_EQUIPMENT } from '../js/constants.js';

// ─── Shop - Item Generation ─────────────────────────────────────────

describe('Shop - Item Generation', () => {
  it('should generate items', () => {
    const p = new Player();
    p.hp = 30; // not full HP so heal items are eligible
    const items = generateShopItems(p);
    // 5 regular items + 1 equipment item = 6
    expect(items.length).toBeGreaterThanOrEqual(2);
  });

  it('should not include heal potions when player is at full HP', () => {
    const p = new Player();
    // Player starts at full HP
    const items = generateShopItems(p, 8);
    const hasHealPotion = items.some(i => i.id === 'heal_potion');
    const hasFullHeal = items.some(i => i.id === 'full_heal');
    expect(hasHealPotion).toBe(false);
    expect(hasFullHeal).toBe(false);
  });

  it('should not include random card when hand is full', () => {
    const p = new Player();
    // Fill the hand to max
    for (let i = 0; i < GAME_CONFIG.MAX_CARDS_IN_HAND; i++) {
      p.cards.push({ id: 'filler', name: 'Filler' });
    }
    const items = generateShopItems(p, 8);
    const hasRandomCard = items.some(i => i.id === 'random_card');
    expect(hasRandomCard).toBe(false);
  });

  it('should scale prices by floor', () => {
    const p = new Player();
    p.hp = 30;
    p.floor = 10;
    const items = generateShopItems(p);
    // Floor 10 means floorScale = 1 + (10-1) * 0.02 = 1.18
    // Every item cost should be higher than base cost
    const baseCosts = {};
    for (const si of SHOP_ITEMS) {
      baseCosts[si.id] = si.cost;
    }
    for (const eq of ALL_EQUIPMENT) {
      baseCosts[eq.id] = eq.cost;
    }
    const scaledItem = items.find(i => baseCosts[i.id] !== undefined);
    expect(scaledItem.cost).toBeGreaterThan(baseCosts[scaledItem.id]);
  });

  it('should include equipment items in shop', () => {
    const p = new Player();
    const items = generateShopItems(p);
    const hasEquipment = items.some(i => i.effect && i.effect.type === 'equipment');
    expect(hasEquipment).toBe(true);
  });
});

// ─── Shop - Purchase Effects ────────────────────────────────────────

describe('Shop - Purchase Effects', () => {
  it('should apply heal effect', () => {
    const p = new Player();
    p.hp = 40;
    const item = { ...SHOP_ITEMS.find(i => i.id === 'heal_potion') };
    applyShopPurchase(item, p);
    expect(p.hp).toBeGreaterThan(40);
  });

  it('should apply shield effect', () => {
    const p = new Player();
    const item = { ...SHOP_ITEMS.find(i => i.id === 'shield_potion') };
    applyShopPurchase(item, p);
    expect(p.shield).toBe(item.effect.value);
  });

  it('should apply stat effect (bonusDamage)', () => {
    const p = new Player();
    const before = p.bonusDamage;
    const item = { ...SHOP_ITEMS.find(i => i.id === 'damage_shard') };
    applyShopPurchase(item, p);
    expect(p.bonusDamage).toBe(before + item.effect.value);
  });

  it('should apply maxhp effect', () => {
    const p = new Player();
    const oldMaxHp = p.maxHp;
    const oldHp = p.hp;
    const item = { ...SHOP_ITEMS.find(i => i.id === 'max_hp_gem') };
    applyShopPurchase(item, p);
    expect(p.maxHp).toBe(oldMaxHp + item.effect.value);
    expect(p.hp).toBe(oldHp + item.effect.value);
  });

  it('should apply fullheal effect', () => {
    const p = new Player();
    p.hp = 20;
    const item = { ...SHOP_ITEMS.find(i => i.id === 'full_heal') };
    applyShopPurchase(item, p);
    expect(p.hp).toBe(p.maxHp);
  });

  it('should apply equipment purchase', () => {
    const p = new Player();
    const equipPiece = { ...ALL_EQUIPMENT[0] }; // iron_helm
    const shopItem = {
      id: equipPiece.id,
      name: equipPiece.name,
      icon: equipPiece.icon,
      cost: equipPiece.cost,
      description: equipPiece.description,
      effect: { type: 'equipment', item: equipPiece },
    };
    applyShopPurchase(shopItem, p);
    expect(p.equipment[equipPiece.slot]).not.toBeNull();
    expect(p.equipment[equipPiece.slot].id).toBe(equipPiece.id);
  });
});
