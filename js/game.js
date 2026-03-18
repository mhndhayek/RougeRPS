import {
  STATE, OUTCOME, VARIANT, GAME_CONFIG, RPS_ICONS,
} from './constants.js';
import { resolveRPS, getEnemyChoice, rollVariant, calculatePlayerDamage, calculateEnemyDamage } from './combat.js';
import { Player } from './player.js';
import { createEnemyForFloor } from './enemy.js';
import { getAbilityChoices, buildPlayerModifiers, buildEnemyModifiers, applyPostRoundEffects } from './abilities.js';
import { applyCard, dealStartingCards } from './cards.js';
import { applyWeaponEffect } from './weapons.js';
import { rollDrop, applyDrop } from './drops.js';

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
    this.onStateChange = null;
  }

  setState(newState) {
    this.state = newState;
    if (this.onStateChange) this.onStateChange(newState);
  }

  // ─── Game Flow ──────────────────────────────────────────────────

  startRun() {
    this.player.reset();
    this.eventLog = [];
    this.pendingDrop = null;
    this.startBattle();
  }

  startBattle() {
    this.enemy = createEnemyForFloor(this.player.floor);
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

    this.setState(STATE.BATTLE_INTRO);

    setTimeout(() => {
      if (this.state === STATE.BATTLE_INTRO) {
        this.setState(STATE.PLAYER_TURN);
      }
    }, 1000);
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
        const enemyMods = buildEnemyModifiers(this.player);
        if (this.activeCardModifiers.deflected) enemyMods.deflected = true;

        // ─── Boss: Counter-Attack + Enrage Bonus ──────────────
        let bonusDmg = 0;
        if (this.enemy.isBoss) {
          bonusDmg = this.enemy.getBonusDamage();
        }

        const edmg = calculateEnemyDamage({
          enemyDamage: this.enemy.damage + bonusDmg,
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

        if (enemyMods.thornsDamage > 0 && edmg.totalDamage > 0) {
          this.enemy.takeDamage(enemyMods.thornsDamage);
          this.player.totalDamageDealt += enemyMods.thornsDamage;
          result.thornsDamage = enemyMods.thornsDamage;
          this.eventLog.push(`Thorns: ${enemyMods.thornsDamage} dmg`);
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
      this.pendingDrop = null;
    }

    this.resolvePostRound();
  }

  resolvePostRound() {
    if (!this.player.alive) {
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

    if (this.player.enemiesDefeated % GAME_CONFIG.ABILITY_SELECT_INTERVAL === 0) {
      const ownedIds = this.player.abilities.map(a => a.id);
      this.abilityChoices = getAbilityChoices(ownedIds);

      if (this.abilityChoices.length > 0) {
        this.setState(STATE.ABILITY_SELECT);
        return;
      }
    }

    this.advanceFloor();
  }

  selectAbility(index) {
    if (this.state !== STATE.ABILITY_SELECT) return;
    if (index < 0 || index >= this.abilityChoices.length) return;

    const ability = this.abilityChoices[index];
    this.player.addAbility(ability);
    this.abilityChoices = [];
    this.advanceFloor();
  }

  advanceFloor() {
    this.player.floor++;

    if (this.player.floor > GAME_CONFIG.MAX_FLOOR) {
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
