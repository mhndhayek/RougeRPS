import {
  STATE, OUTCOME, VARIANT, GAME_CONFIG, RPS_ICONS,
} from './constants.js';
import { resolveRPS, getEnemyChoice, rollVariant, calculatePlayerDamage, calculateEnemyDamage } from './combat.js';
import { Player } from './player.js';
import { createEnemyForFloor, createSpecialEnemy } from './enemy.js';
import { getAbilityChoices, buildPlayerModifiers, buildEnemyModifiers, applyPostRoundEffects } from './abilities.js';
import { applyCard, dealStartingCards } from './cards.js';
import { applyWeaponEffect } from './weapons.js';
import { rollDrop, applyDrop } from './drops.js';
import { generateShopItems, applyShopPurchase, getShopkeeper } from './shop.js';
import { generateActMap, getNodeById, getAvailableNodes, NODE_TYPE } from './dungeon-map.js';

export class Game {
  constructor() {
    this.player = new Player();
    this.enemy = null;
    this.state = STATE.MENU;
    this.roundResult = null;
    this.abilityChoices = [];
    this.activeCardModifiers = {};
    this.activeCard = null;
    this.pendingEnemyChoice = null;
    this.revealedEnemyChoice = null;
    this.eventLog = [];
    this.pendingDrop = null;
    this.waitingForContinue = false;
    this.battleHistory = [];
    this.shopItems = [];
    this.shopkeeper = null;
    this.nextShopFloor = 0;
    // Dungeon map
    this.dungeonMap = null;
    this.currentNodeId = null;
    this.currentAct = 1;
    this.onStateChange = null;
  }

  setState(newState) {
    this.state = newState;
    if (this.onStateChange) this.onStateChange(newState);
  }

  // ─── Game Flow ──────────────────────────────────────────────────

  showCharacterSelect() {
    this.setState(STATE.CHARACTER_SELECT);
  }

  startRun(raceData, traitData) {
    this.player.reset(raceData, traitData);
    this.eventLog = [];
    this.pendingDrop = null;
    this.currentAct = 1;
    this.currentNodeId = null;
    this.dungeonMap = generateActMap(1);
    // Auto-select start node (floor 0) and begin first battle
    const startNode = this.dungeonMap.floors[0][0];
    this.selectMapNode(startNode.id);
  }

  startBattle(enemyOverride) {
    this.enemy = enemyOverride || createEnemyForFloor(this.player.floor);
    this.roundResult = null;
    this.activeCard = null;
    this.activeCardModifiers = {};
    this.revealedEnemyChoice = null;
    this.pendingEnemyChoice = null;
    this.player.secondWindUsed = false;
    this.waitingForContinue = false;
    this.pendingDrop = null;
    this.battleHistory = [];

    const cardEvents = dealStartingCards(this.player);
    this.eventLog = cardEvents;

    this.pendingEquipSwap = null;

    this.setState(STATE.BATTLE_INTRO);

    // Check mind read (ability + equipment) at battle start
    this._checkMindRead();

    setTimeout(() => {
      if (this.state === STATE.BATTLE_INTRO) {
        this.setState(STATE.PLAYER_TURN);
      }
    }, 1000);
  }

  _checkMindRead() {
    const ability = this.player.abilities.find(a => a.effect.passive === 'mindRead');
    const abilityChance = ability ? ability.effect.chance : 0;
    const equipChance = this.player.getEquipmentBonus('mindReadBonus');
    const totalChance = abilityChance + equipChance;
    if (totalChance > 0 && Math.random() < totalChance) {
      const bias = this.enemy.isBoss ? this.enemy.getBossRPSBias() : null;
      this.pendingEnemyChoice = getEnemyChoice(bias);
      this.revealedEnemyChoice = this.pendingEnemyChoice;
      this.eventLog.push(`Mind Read! Enemy will throw ${RPS_ICONS[this.pendingEnemyChoice]} ${this.pendingEnemyChoice.toUpperCase()}!`);
    }
  }

  // ─── Card Play ──────────────────────────────────────────────────

  playCard(cardIndex) {
    if (this.state !== STATE.PLAYER_TURN) return null;

    const card = this.player.removeCard(cardIndex);
    if (!card) return null;

    this.activeCard = card;
    const result = applyCard(card, this.player, this.enemy);
    this.activeCardModifiers = result.modifiers;
    this.eventLog = [...result.events];

    if (result.immediateEnemyDamage > 0) {
      let dmg = result.immediateEnemyDamage;
      // Boss damage shield reduces bomb/direct damage too
      if (this.enemy.isBoss && this.enemy.damageShieldCharges > 0) {
        dmg = this.enemy.applyDamageShield(dmg);
        this.eventLog.push('Damage shield absorbed some impact!');
      }
      this.enemy.takeDamage(dmg);
      this.player.totalDamageDealt += dmg;

      if (!this.enemy.alive) {
        this.onEnemyDefeated();
        return { events: this.eventLog, enemyDefeated: true };
      }
    }

    if (result.modifiers._predict) {
      const bias = this.enemy.isBoss ? this.enemy.getBossRPSBias() : null;
      this.pendingEnemyChoice = getEnemyChoice(bias);
      this.revealedEnemyChoice = this.pendingEnemyChoice;
      this.eventLog.push(`Enemy will throw ${RPS_ICONS[this.pendingEnemyChoice]} ${this.pendingEnemyChoice.toUpperCase()}!`);
    }

    return { events: this.eventLog, enemyDefeated: false };
  }

  // ─── RPS Round ──────────────────────────────────────────────────

  playRound(playerChoice) {
    if (this.state !== STATE.PLAYER_TURN) return null;

    this.player.recordRound();
    this.eventLog = [];
    this.pendingDrop = null;

    // Bosses may use adaptive RPS bias
    const bias = this.enemy.isBoss ? this.enemy.getBossRPSBias() : null;
    const enemyChoice = this.pendingEnemyChoice || getEnemyChoice(bias);
    this.pendingEnemyChoice = null;
    this.revealedEnemyChoice = null;

    const variant = rollVariant(this.player.goldChance);
    let outcome = resolveRPS(playerChoice, enemyChoice);

    if (outcome === OUTCOME.TIE && this.activeCardModifiers._mirror) {
      outcome = OUTCOME.WIN;
      this.eventLog.push('Mirror turned a tie into a win!');
    }

    const weapon = this.player.weapons[playerChoice];

    const result = {
      playerChoice,
      enemyChoice,
      variant,
      outcome,
      weapon,
      playerDamage: 0,
      enemyDamage: { hpDamage: 0, shieldDamage: 0 },
      events: [],
      poisonDamage: 0,
      thornsDamage: 0,
      drop: null,
      bossDodged: false,
      bossPhaseImmune: false,
    };

    // ─── Boss: Phase Shift Immunity ─────────────────────────────
    if (this.enemy.isBoss && this.enemy.phaseShiftImmune) {
      result.bossPhaseImmune = true;
      this.eventLog.push(`${this.enemy.name} is between dimensions — immune!`);
    }

    if (!result.bossPhaseImmune) {
      if (outcome === OUTCOME.WIN) {
        const playerMods = buildPlayerModifiers(this.player, this.enemy, outcome);

        if (this.activeCardModifiers.ignoreDefense) playerMods.ignoreDefense = true;
        if (this.activeCardModifiers.damageMultiplier) {
          playerMods.damageMultiplier *= this.activeCardModifiers.damageMultiplier;
        }

        playerMods.bonusDamage += weapon.bonusDamage || 0;

        let dmg = calculatePlayerDamage({
          baseDamage: this.player.totalDamage,
          variant,
          enemyDefense: this.enemy.defense,
          modifiers: playerMods,
        });

        // ─── Boss: Dodge ──────────────────────────────────────
        if (this.enemy.isBoss && this.enemy.shouldDodge()) {
          result.bossDodged = true;
          dmg = 0;
          this.eventLog.push(`${this.enemy.name} dodged your attack!`);
        }

        // ─── Boss: Damage Shield ──────────────────────────────
        if (!result.bossDodged && this.enemy.isBoss && this.enemy.damageShieldCharges > 0) {
          dmg = this.enemy.applyDamageShield(dmg);
          this.eventLog.push(`Damage shield! (${this.enemy.damageShieldCharges} left)`);
        }

        if (!result.bossDodged) {
          this.enemy.takeDamage(dmg);
          this.player.totalDamageDealt += dmg;
          result.playerDamage = dmg;

          if (variant !== VARIANT.NORMAL) {
            this.eventLog.push(`${variant.toUpperCase()} variant!`);
          }

          const weaponResult = applyWeaponEffect(weapon, this.enemy, this.player);
          if (weaponResult.extraDamage > 0) {
            this.enemy.takeDamage(weaponResult.extraDamage);
            this.player.totalDamageDealt += weaponResult.extraDamage;
            result.playerDamage += weaponResult.extraDamage;
          }
          this.eventLog.push(...weaponResult.events);

          if (this.activeCardModifiers._steal) {
            const card = this.player.addRandomCard();
            if (card) this.eventLog.push(`Stole: ${card.name}!`);
          }

          const drop = rollDrop();
          if (drop) {
            this.pendingDrop = drop;
            result.drop = drop;
          }
        }

      } else if (outcome === OUTCOME.LOSE) {
        // ─── Player Dodge (Quick trait) ──────────────────────
        if (this.player.dodgeBonus > 0 && Math.random() < this.player.dodgeBonus) {
          result.playerDodged = true;
          this.eventLog.push('Quick reflexes! Dodged the attack!');
        }

        const enemyMods = buildEnemyModifiers(this.player);
        if (this.activeCardModifiers.deflected) enemyMods.deflected = true;
        if (result.playerDodged) enemyMods.evaded = true;

        // ─── Boss: Counter-Attack + Enrage Bonus ──────────────
        let bonusDmg = 0;
        if (this.enemy.isBoss) {
          bonusDmg = this.enemy.getBonusDamage();
        }

        // Equipment: Berserker Vest amplifies incoming damage
        const dmgTakenMult = this.player.getEquipmentBonus('damageTakenMultiplier');
        const rawEnemyDmg = this.enemy.damage + bonusDmg;
        const amplifiedDmg = dmgTakenMult > 0 ? Math.ceil(rawEnemyDmg * (1 + dmgTakenMult)) : rawEnemyDmg;

        const edmg = calculateEnemyDamage({
          enemyDamage: amplifiedDmg,
          playerDefense: this.player.totalDefense,
          playerShield: this.player.shield,
          modifiers: enemyMods,
        });

        this.player.takeDamage(edmg.hpDamage, edmg.shieldDamage);
        result.enemyDamage = edmg;

        if (bonusDmg > 0 && edmg.totalDamage > 0) {
          this.eventLog.push(`${this.enemy.name} counter-attacks! +${bonusDmg} damage!`);
        }

        if (enemyMods.blocked) this.eventLog.push('Block Master!');
        if (enemyMods.evaded) this.eventLog.push('Evaded!');
        if (enemyMods.deflected) this.eventLog.push('Deflected!');
        if (enemyMods.sanctuary) this.eventLog.push('Sanctuary protects you!');

        // Equipment: Thorn Band stacks with ability thorns
        const equipThorns = this.player.getEquipmentBonus('thornsDamage');
        const totalThorns = enemyMods.thornsDamage + equipThorns;
        if (totalThorns > 0 && edmg.totalDamage > 0) {
          this.enemy.takeDamage(totalThorns);
          this.player.totalDamageDealt += totalThorns;
          result.thornsDamage = totalThorns;
          this.eventLog.push(`Thorns: ${totalThorns} dmg`);
        }

      } else {
        if (this.player.hasAbility('lucky')) {
          const playerMods = buildPlayerModifiers(this.player, this.enemy, outcome);
          playerMods.damageMultiplier *= 0.5;

          const dmg = calculatePlayerDamage({
            baseDamage: this.player.totalDamage,
            variant: VARIANT.NORMAL,
            enemyDefense: this.enemy.defense,
            modifiers: playerMods,
          });

          this.enemy.takeDamage(dmg);
          this.player.totalDamageDealt += dmg;
          result.playerDamage = dmg;
          this.eventLog.push(`Lucky! ${dmg} dmg on tie!`);
        }
      }
    }

    const poisonDmg = this.enemy.applyPoison();
    if (poisonDmg > 0) {
      this.player.totalDamageDealt += poisonDmg;
      result.poisonDamage = poisonDmg;
      this.eventLog.push(`Poison: ${poisonDmg} dmg`);
    }

    // Inferno DOT
    const infernoDmg = this.enemy.applyInferno();
    if (infernoDmg > 0) {
      this.player.totalDamageDealt += infernoDmg;
      result.infernoDamage = infernoDmg;
      this.eventLog.push(`Inferno: ${infernoDmg} fire dmg`);
    }

    // Tick Death Mark curse duration
    this.enemy.tickDamageCurse();

    // Tick Sanctuary duration
    if (this.player.sanctuaryDuration > 0) {
      this.player.sanctuaryDuration--;
      if (this.player.sanctuaryDuration > 0) {
        this.eventLog.push(`Sanctuary: ${this.player.sanctuaryDuration} rounds left`);
      } else {
        this.eventLog.push('Sanctuary faded.');
      }
    }

    const isGold = variant === VARIANT.GOLD || variant === VARIANT.DIAMOND;
    const postEvents = applyPostRoundEffects(this.player, outcome, isGold);
    this.eventLog.push(...postEvents);

    // ─── Boss: Post-round abilities ─────────────────────────────
    if (this.enemy.isBoss && this.enemy.alive) {
      const bossEvents = this.enemy.processBossAbilities(playerChoice);
      this.eventLog.push(...bossEvents);

      // Card burn
      const burnEvents = this.enemy.tryCardBurn(this.player);
      this.eventLog.push(...burnEvents);
    }

    result.events = [...this.eventLog];
    this.activeCard = null;
    this.activeCardModifiers = {};
    this.roundResult = result;

    this.battleHistory.push({
      round: this.battleHistory.length + 1,
      playerChoice: result.playerChoice,
      enemyChoice: result.enemyChoice,
      outcome: result.outcome,
      variant: result.variant,
      playerDamage: result.playerDamage,
      enemyDamage: result.enemyDamage,
      bossDodged: result.bossDodged,
      bossPhaseImmune: result.bossPhaseImmune,
      events: [...result.events],
    });

    this.waitingForContinue = true;
    this.setState(STATE.RESOLUTION);

    return result;
  }

  // ─── Click to Continue (replaces fragile setTimeout) ────────────

  continue() {
    if (!this.waitingForContinue) return;
    this.waitingForContinue = false;

    if (this.pendingDrop) {
      const dropEvents = applyDrop(this.pendingDrop, this.player);
      this.eventLog.push(...dropEvents);
      // Check if equipment drop needs a swap decision
      if (this.pendingDrop._pendingEquipChoice) {
        this.pendingEquipSwap = this.pendingDrop.item;
        this.pendingDrop = null;
        // Renderer will show swap UI; resolvePostRound called after decision
        return;
      }
      this.pendingDrop = null;
    }

    this.resolvePostRound();
  }

  equipSwapAccept() {
    if (!this.pendingEquipSwap) return;
    this.player.equip(this.pendingEquipSwap);
    this.eventLog.push(`Equipped: ${this.pendingEquipSwap.name}!`);
    this.pendingEquipSwap = null;
    this.resolvePostRound();
  }

  equipSwapDecline() {
    if (!this.pendingEquipSwap) return;
    this.eventLog.push(`Kept current equipment.`);
    this.pendingEquipSwap = null;
    this.resolvePostRound();
  }

  resolvePostRound() {
    if (!this.player.alive) {
      // Save 50% gold for next run
      const carryover = Math.floor(this.player.gold * GAME_CONFIG.GOLD_CARRYOVER);
      localStorage.setItem('carryoverGold', String(carryover));
      this.setState(STATE.GAME_OVER);
      return;
    }

    if (!this.enemy.alive) {
      this.onEnemyDefeated();
      return;
    }

    this.setState(STATE.PLAYER_TURN);
  }

  onEnemyDefeated() {
    this.player.enemiesDefeated++;

    // Gold reward for clearing node
    const { GOLD_PER_WIN_MIN, GOLD_PER_WIN_MAX } = GAME_CONFIG;
    let floorGold = GOLD_PER_WIN_MIN + Math.floor(Math.random() * (GOLD_PER_WIN_MAX - GOLD_PER_WIN_MIN + 1));
    floorGold = Math.round(floorGold * (1 + (this.player.floor - 1) * 0.1));

    // Gold Goblin bonus
    const currentNode = this.currentNodeId ? getNodeById(this.dungeonMap, this.currentNodeId) : null;
    if (currentNode && currentNode.type === NODE_TYPE.GOLD_GOBLIN) {
      floorGold += GAME_CONFIG.GOLD_GOBLIN_REWARD;
      this.eventLog.push(`Gold Goblin defeated! +${GAME_CONFIG.GOLD_GOBLIN_REWARD} 🪙`);
    }

    // Boss bonus
    if (this.enemy && this.enemy.isBoss) {
      floorGold += GAME_CONFIG.BOSS_KILL_BONUS;
    }
    this.player.addGold(floorGold);
    this.eventLog.push(`+${floorGold} 🪙`);

    // Ability select check
    if (this.player.enemiesDefeated % GAME_CONFIG.ABILITY_SELECT_INTERVAL === 0) {
      const ownedIds = this.player.abilities.map(a => a.id);
      this.abilityChoices = getAbilityChoices(ownedIds);
      if (this.abilityChoices.length > 0) {
        this.setState(STATE.ABILITY_SELECT);
        return;
      }
    }

    this.onNodeCleared();
  }

  selectAbility(index) {
    if (this.state !== STATE.ABILITY_SELECT) return;
    if (index < 0 || index >= this.abilityChoices.length) return;

    const ability = this.abilityChoices[index];
    this.player.addAbility(ability);
    this.abilityChoices = [];
    this.onNodeCleared();
  }

  // ─── Dungeon Map Navigation ───────────────────────────────────

  onNodeCleared() {
    const currentNode = getNodeById(this.dungeonMap, this.currentNodeId);
    if (currentNode) currentNode.visited = true;

    // Boss defeated? Next act or victory
    if (currentNode && currentNode.type === NODE_TYPE.BOSS) {
      this.currentAct++;
      if (this.currentAct > 4) {
        localStorage.removeItem('carryoverGold');
        this.setState(STATE.VICTORY);
        return;
      }
      // Generate next act map
      this.dungeonMap = generateActMap(this.currentAct);
      this.currentNodeId = null;
    }

    this.showMap();
  }

  showMap() {
    this.setState(STATE.MAP);
  }

  selectMapNode(nodeId) {
    const node = getNodeById(this.dungeonMap, nodeId);
    if (!node) return;

    // Mark as current
    this.dungeonMap.allNodes.forEach(n => n.current = false);
    node.current = true;
    this.currentNodeId = nodeId;

    // Reveal unknown nodes
    if (node.type === NODE_TYPE.UNKNOWN) {
      node.reveal();
    }

    // Advance floor
    this.player.floor = (this.currentAct - 1) * 5 + node.floor + 1;

    // Handle node type
    switch (node.type) {
      case NODE_TYPE.START:
      case NODE_TYPE.MONSTER:
        this.startBattle();
        break;
      case NODE_TYPE.BOSS:
        this.startBattle();
        break;
      case NODE_TYPE.GOLD_GOBLIN:
        this.startBattle(createSpecialEnemy('gold_goblin'));
        break;
      case NODE_TYPE.SHOP:
        this.openShop();
        break;
      case NODE_TYPE.CAMP:
        this.setState(STATE.CAMP);
        break;
      default:
        this.startBattle();
    }
  }

  // ─── Shop ─────────────────────────────────────────────────────

  openShop() {
    this.shopItems = generateShopItems(this.player, 5);
    this.shopkeeper = getShopkeeper();
    this.setState(STATE.SHOP);
  }

  purchaseShopItem(index) {
    if (this.state !== STATE.SHOP) return null;
    const item = this.shopItems[index];
    if (!item) return null;
    const effectiveCost = Math.max(1, Math.floor(item.cost * (1 - this.player.shopDiscount)));
    if (this.player.gold < effectiveCost) return null;

    this.player.spendGold(effectiveCost);
    const events = applyShopPurchase(item, this.player);
    this.shopItems.splice(index, 1);
    return { item, events };
  }

  skipShop() {
    if (this.state !== STATE.SHOP) return;
    this.onNodeCleared();
  }

  // ─── Camp ─────────────────────────────────────────────────────

  campRest() {
    if (this.state !== STATE.CAMP) return;
    const healAmount = Math.floor(this.player.maxHp * GAME_CONFIG.CAMP_HEAL_PERCENT);
    this.player.heal(healAmount);
    this.onNodeCleared();
  }

  campUpgradeCard(cardIndex) {
    if (this.state !== STATE.CAMP) return;
    const card = this.player.cards[cardIndex];
    if (!card || card.upgraded) return;
    // Upgrade: +50% effect values
    card.upgraded = true;
    card.name = card.name + '+';
    if (card.effect.value) card.effect.value = Math.ceil(card.effect.value * 1.5);
    if (card.effect.damage) card.effect.damage = Math.ceil(card.effect.damage * 1.5);
    if (card.effect.multiplier) card.effect.multiplier = Math.round(card.effect.multiplier * 1.5 * 10) / 10;
    this.onNodeCleared();
  }

  campRemoveCard(cardIndex) {
    if (this.state !== STATE.CAMP) return;
    this.player.removeCard(cardIndex);
    this.onNodeCleared();
  }

  // ─── Legacy ───────────────────────────────────────────────────

  advanceFloor() {
    // Legacy: used by endless mode
    this.player.floor++;
    if (this.player.floor > GAME_CONFIG.MAX_FLOOR) {
      localStorage.removeItem('carryoverGold');
      this.setState(STATE.VICTORY);
      return;
    }
    this.startBattle();
  }

  continueEndless() {
    this.startBattle();
  }

  returnToMenu() {
    this.setState(STATE.MENU);
  }
}
