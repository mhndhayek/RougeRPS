import { describe, it, expect } from './framework.js';
import { Player } from '../js/player.js';
import { EQUIPMENT, ALL_EQUIPMENT, EQUIPMENT_SLOTS } from '../js/constants.js';

// Helper to find equipment by id
const findItem = (id) => ALL_EQUIPMENT.find((e) => e.id === id);

// ─── Initialization ─────────────────────────────────────────────────

describe('Equipment - Initialization', () => {
  it('should have empty equipment slots on new player', () => {
    const p = new Player();
    expect(p.equipment.helmet).toBeNull();
    expect(p.equipment.armor).toBeNull();
    expect(p.equipment.ring).toBeNull();
  });

  it('should clear equipment on reset', () => {
    const p = new Player();
    p.equip(findItem('iron_helm'));
    p.equip(findItem('chain_mail'));
    p.equip(findItem('gold_ring'));
    p.reset();
    expect(p.equipment.helmet).toBeNull();
    expect(p.equipment.armor).toBeNull();
    expect(p.equipment.ring).toBeNull();
  });
});

// ─── Equipping ──────────────────────────────────────────────────────

describe('Equipment - Equipping', () => {
  it('should equip iron helm and increase defense by 3', () => {
    const p = new Player();
    const baseDef = p.bonusDefense;
    p.equip(findItem('iron_helm'));
    expect(p.equipment.helmet).not.toBeNull();
    expect(p.bonusDefense).toBe(baseDef + 3);
  });

  it('should equip chain mail and increase defense by 5, decrease damage by 1', () => {
    const p = new Player();
    const baseDef = p.bonusDefense;
    const baseDmg = p.bonusDamage;
    p.equip(findItem('chain_mail'));
    expect(p.equipment.armor).not.toBeNull();
    expect(p.bonusDefense).toBe(baseDef + 5);
    expect(p.bonusDamage).toBe(baseDmg - 1);
  });

  it('should equip gold ring and increase goldChanceBonus', () => {
    const p = new Player();
    const baseGold = p.goldChanceBonus;
    p.equip(findItem('gold_ring'));
    expect(p.equipment.ring).not.toBeNull();
    expect(p.goldChanceBonus).toBe(baseGold + 0.10);
  });

  it('should equip ring of vitality and increase maxHp and hp by 15', () => {
    const p = new Player();
    const baseMaxHp = p.maxHp;
    const baseHp = p.hp;
    p.equip(findItem('ring_vitality'));
    expect(p.maxHp).toBe(baseMaxHp + 15);
    expect(p.hp).toBe(baseHp + 15);
  });

  it('should equip shadow cloak and increase dodgeBonus by 0.10', () => {
    const p = new Player();
    const baseDodge = p.dodgeBonus;
    p.equip(findItem('shadow_cloak'));
    expect(p.equipment.armor).not.toBeNull();
    expect(p.dodgeBonus).toBe(baseDodge + 0.10);
  });
});

// ─── Unequipping ────────────────────────────────────────────────────

describe('Equipment - Unequipping', () => {
  it('should unequip and reverse stat bonuses', () => {
    const p = new Player();
    const baseDef = p.bonusDefense;
    p.equip(findItem('iron_helm'));
    expect(p.bonusDefense).toBe(baseDef + 3);
    p.unequip('helmet');
    expect(p.bonusDefense).toBe(baseDef);
    expect(p.equipment.helmet).toBeNull();
  });

  it('should return the removed item', () => {
    const p = new Player();
    const item = findItem('chain_mail');
    p.equip(item);
    const removed = p.unequip('armor');
    expect(removed.id).toBe('chain_mail');
  });

  it('should return null for empty slot', () => {
    const p = new Player();
    const result = p.unequip('helmet');
    expect(result).toBeNull();
  });
});

// ─── Swapping ───────────────────────────────────────────────────────

describe('Equipment - Swapping', () => {
  it('should replace current item and adjust stats', () => {
    const p = new Player();
    const baseDef = p.bonusDefense;
    const baseDmg = p.bonusDamage;

    // Equip iron helm: +3 defense
    p.equip(findItem('iron_helm'));
    expect(p.bonusDefense).toBe(baseDef + 3);
    expect(p.bonusDamage).toBe(baseDmg);

    // Swap to skull cap: +2 damage, -1 defense (iron helm bonuses removed)
    const old = p.equip(findItem('skull_cap'));
    expect(old.id).toBe('iron_helm');
    expect(p.bonusDefense).toBe(baseDef - 1);
    expect(p.bonusDamage).toBe(baseDmg + 2);
    expect(p.equipment.helmet.id).toBe('skull_cap');
  });
});

// ─── getEquipmentBonus ──────────────────────────────────────────────

describe('Equipment - getEquipmentBonus', () => {
  it('should aggregate bonuses across slots', () => {
    const p = new Player();
    p.equip(findItem('thorn_band'));
    expect(p.getEquipmentBonus('thornsDamage')).toBe(2);
  });

  it('should return 0 for no equipment', () => {
    const p = new Player();
    expect(p.getEquipmentBonus('bonusDamage')).toBe(0);
    expect(p.getEquipmentBonus('thornsDamage')).toBe(0);
    expect(p.getEquipmentBonus('mindReadBonus')).toBe(0);
  });

  it('should aggregate mindReadBonus from crown of insight', () => {
    const p = new Player();
    p.equip(findItem('crown_insight'));
    expect(p.getEquipmentBonus('mindReadBonus')).toBe(0.15);
  });
});

// ─── Mixed Bonuses ──────────────────────────────────────────────────

describe('Equipment - Mixed Bonuses', () => {
  it('should handle skull cap with +2 damage and -1 defense', () => {
    const p = new Player();
    p.equip(findItem('skull_cap'));
    expect(p.bonusDamage).toBe(2);
    expect(p.bonusDefense).toBe(-1);
  });

  it('should stack equipment bonuses with ability bonuses', () => {
    const p = new Player();
    // Add a damage ability (+3 bonusDamage)
    p.addAbility({
      id: 'power_strike',
      name: 'Power Strike',
      effect: { stat: 'bonusDamage', value: 3 },
    });
    expect(p.bonusDamage).toBe(3);

    // Equip skull cap (+2 bonusDamage)
    p.equip(findItem('skull_cap'));
    expect(p.bonusDamage).toBe(5);

    // totalDamage = baseDamage(5) + bonusDamage(5) = 10
    expect(p.totalDamage).toBe(p.baseDamage + 5);
  });
});
