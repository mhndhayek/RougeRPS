// ─── Press-and-Hold Detail Popup System ──────────────────────────────────
// Shows contextual info panels on long-press (mobile) or long-click (desktop).

import { RARITY_COLORS } from './constants.js';

// ─── Long-Press Helper ──────────────────────────────────────────────────

export function attachLongPress(el, callback, duration = 400) {
  let timer = null;
  let startX = 0;
  let startY = 0;
  let fired = false;

  el.addEventListener('pointerdown', (e) => {
    startX = e.clientX;
    startY = e.clientY;
    fired = false;
    timer = setTimeout(() => {
      fired = true;
      callback(e);
    }, duration);
  });

  el.addEventListener('pointermove', (e) => {
    if (timer && (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10)) {
      clearTimeout(timer);
      timer = null;
    }
  });

  const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } };
  el.addEventListener('pointerup', cancel);
  el.addEventListener('pointerleave', cancel);
  el.addEventListener('contextmenu', (e) => e.preventDefault());

  // Prevent click from firing after long-press
  el.addEventListener('click', (e) => {
    if (fired) {
      e.stopImmediatePropagation();
      e.preventDefault();
      fired = false;
    }
  }, true);
}

// ─── DetailPopup Class ──────────────────────────────────────────────────

export class DetailPopup {
  constructor(game) {
    this.game = game;
    this.overlay = document.getElementById('detail-popup');
    this.header = document.getElementById('detail-header');
    this.body = document.getElementById('detail-body');

    if (this.overlay) {
      this.overlay.addEventListener('click', () => this.hide());
    }
  }

  show(headerHTML, bodyHTML) {
    if (!this.overlay) return;
    this.header.innerHTML = headerHTML;
    this.body.innerHTML = bodyHTML;
    this.overlay.classList.remove('hidden');
  }

  hide() {
    if (!this.overlay) return;
    this.overlay.classList.add('hidden');
  }

  // ─── Content Builders ────────────────────────────────────────────

  buildCardDetail(card) {
    const color = RARITY_COLORS[card.rarity] || '#b0b0b0';
    const header = `<span class="detail-icon">${card.icon}</span><span class="detail-name" style="color:${color}">${card.name}</span><span class="detail-rarity" style="color:${color}">${card.rarity}</span>`;

    let effectText = card.description;
    const e = card.effect;
    if (e) {
      switch (e.type) {
        case 'bomb': effectText = `Deal ${e.damage} direct damage to the enemy.`; break;
        case 'heal': effectText = `Restore ${e.value} HP.`; break;
        case 'shield': effectText = `Gain ${e.value} shield points.`; break;
        case 'power': effectText = `Multiply your damage by ${e.multiplier}x this round.`; break;
        case 'poison': effectText = `Inflict ${e.damage} poison damage per round for ${e.duration} rounds (${e.damage * e.duration} total).`; break;
        case 'pierce': effectText = 'Ignore all enemy defense this round.'; break;
        case 'predict': effectText = "Reveal the enemy's next RPS choice."; break;
        case 'mirror': effectText = 'Ties count as wins this round.'; break;
        case 'steal': effectText = 'If you win this round, gain a random card.'; break;
        case 'deflect': effectText = 'Take zero damage if you lose this round.'; break;
        case 'death_mark': effectText = `Curse the enemy: they take ${Math.round((e.multiplier - 1) * 100)}% more damage for ${e.duration} rounds.`; break;
        case 'sanctuary': effectText = `Block all incoming damage for ${e.duration} rounds.`; break;
        case 'inferno': effectText = `Deal ${e.damage} fire damage per round for ${e.duration} rounds (${e.damage * e.duration} total).`; break;
      }
    }

    const body = `
      <div class="detail-desc">${effectText}</div>
      <div class="detail-divider"></div>
      <div class="detail-hint">Tap card to use during your turn</div>
    `;
    this.show(header, body);
  }

  buildAbilityDetail(ability, player) {
    const header = `<span class="detail-icon">${ability.icon}</span><span class="detail-name">${ability.name}</span><span class="detail-rarity" style="color:${RARITY_COLORS[ability.rarity] || '#b0b0b0'}">${ability.rarity}</span>`;

    let contextLine = '';
    if (ability.id === 'combo_master' && player) {
      contextLine = `<div class="detail-stat"><span class="detail-label">Win streak</span><span class="detail-value">${player.winStreak} (+${player.winStreak} dmg)</span></div>`;
    } else if (ability.id === 'berserker' && player) {
      const missing = player.maxHp - player.hp;
      const bonus = Math.floor(missing / 10);
      contextLine = `<div class="detail-stat"><span class="detail-label">Missing HP</span><span class="detail-value">${missing} (+${bonus} dmg)</span></div>`;
    } else if (ability.id === 'scavenger' && player) {
      contextLine = `<div class="detail-stat"><span class="detail-label">Wins to next card</span><span class="detail-value">${2 - (player.scavengerCounter || 0)}</span></div>`;
    }

    const body = `
      <div class="detail-desc">${ability.description}</div>
      ${contextLine ? '<div class="detail-divider"></div>' + contextLine : ''}
    `;
    this.show(header, body);
  }

  buildBossAbilityDetail(abilityObj, enemy) {
    const names = {
      dodge: 'Dodge', counterAttack: 'Counter Attack', enrage: 'Enrage',
      cardBurn: 'Card Burn', damageShield: 'Damage Shield',
      phaseShift: 'Phase Shift', rpsReads: 'Adaptive AI',
    };
    const name = names[abilityObj.id] || abilityObj.id;
    const header = `<span class="detail-icon">👹</span><span class="detail-name">${name}</span>`;

    let status = '';
    if (abilityObj.id === 'enrage' && enemy) {
      status = enemy.enraged
        ? '<div class="detail-stat"><span class="detail-label">Status</span><span class="detail-value" style="color:var(--red)">ACTIVE</span></div>'
        : `<div class="detail-stat"><span class="detail-label">Triggers at</span><span class="detail-value">${Math.round(abilityObj.threshold * 100)}% HP</span></div>`;
    } else if (abilityObj.id === 'damageShield' && enemy) {
      status = `<div class="detail-stat"><span class="detail-label">Charges left</span><span class="detail-value">${enemy.damageShieldCharges}</span></div>`;
    } else if (abilityObj.id === 'phaseShift' && enemy) {
      status = enemy.phaseShiftImmune
        ? '<div class="detail-stat"><span class="detail-label">Status</span><span class="detail-value" style="color:var(--red)">IMMUNE NOW</span></div>'
        : `<div class="detail-stat"><span class="detail-label">Triggers</span><span class="detail-value">Every ${abilityObj.interval} rounds</span></div>`;
    }

    const body = `
      <div class="detail-desc">${abilityObj.desc}</div>
      ${status ? '<div class="detail-divider"></div>' + status : ''}
    `;
    this.show(header, body);
  }

  buildEnemyDetail(enemy, player) {
    const header = `<span class="detail-icon">❤️</span><span class="detail-name">${enemy.name}</span>${enemy.isBoss ? '<span class="detail-rarity" style="color:var(--red)">BOSS</span>' : ''}`;

    const playerDmg = Math.max(1, player.totalDamage - enemy.defense);
    const enemyDmg = Math.max(0, enemy.damage - player.totalDefense);

    let rows = `
      <div class="detail-stat"><span class="detail-label">HP</span><span class="detail-value">${enemy.hp} / ${enemy.maxHp}</span></div>
      <div class="detail-stat"><span class="detail-label">Attack</span><span class="detail-value">${enemy.damage}</span></div>
      <div class="detail-stat"><span class="detail-label">Defense</span><span class="detail-value">${enemy.defense}</span></div>
      <div class="detail-divider"></div>
      <div class="detail-stat"><span class="detail-label">Your base hit</span><span class="detail-value" style="color:var(--green)">${playerDmg}</span></div>
      <div class="detail-stat"><span class="detail-label">Their hit on you</span><span class="detail-value" style="color:var(--red)">${enemyDmg}</span></div>
    `;

    if (player.shield > 0) {
      rows += `<div class="detail-stat"><span class="detail-label">Your shield</span><span class="detail-value" style="color:var(--cyan)">${player.shield}</span></div>`;
    }

    if (enemy.isBoss && enemy.bossAbilities.length > 0) {
      rows += '<div class="detail-divider"></div>';
      rows += `<div class="detail-stat"><span class="detail-label">Boss</span><span class="detail-value">${enemy.bossAbilityName}</span></div>`;
      enemy.bossAbilities.forEach(a => {
        rows += `<div class="detail-stat"><span class="detail-label" style="padding-left:0.5rem">${a.id}</span><span class="detail-value" style="font-size:0.7rem">${a.desc}</span></div>`;
      });
    }

    this.show(header, rows);
  }

  buildRPSDetail(rpsType, player, enemy) {
    const weapon = player.weapons[rpsType];
    const rpsNames = { rock: 'Rock', paper: 'Paper', scissors: 'Scissors' };
    const rpsIcons = { rock: '✊', paper: '✋', scissors: '✌️' };
    const weaponName = weapon.id !== 'normal' ? `${weapon.name} ${rpsNames[rpsType]}` : rpsNames[rpsType];
    const header = `<span class="detail-icon">${rpsIcons[rpsType]}</span><span class="detail-name">${weaponName}</span>`;

    const baseDmg = player.totalDamage + (weapon.bonusDamage || 0);
    const estDmg = Math.max(1, baseDmg - (enemy ? enemy.defense : 0));
    const enemyDmg = enemy ? Math.max(0, enemy.damage - player.totalDefense) : 0;

    let rows = `
      <div class="detail-stat"><span class="detail-label">Base damage</span><span class="detail-value">${player.totalDamage}</span></div>
    `;

    if (weapon.bonusDamage) {
      rows += `<div class="detail-stat"><span class="detail-label">Weapon bonus</span><span class="detail-value" style="color:${weapon.color}">+${weapon.bonusDamage}</span></div>`;
    }

    if (weapon.description && weapon.id !== 'normal') {
      rows += `<div class="detail-desc" style="font-size:0.7rem;margin:0.2rem 0">${weapon.description}</div>`;
    }

    if (enemy) {
      rows += `
        <div class="detail-divider"></div>
        <div class="detail-stat"><span class="detail-label">Est. damage on win</span><span class="detail-value" style="color:var(--green)">${estDmg}</span></div>
        <div class="detail-stat"><span class="detail-label">Enemy dmg on loss</span><span class="detail-value" style="color:var(--red)">${enemyDmg}</span></div>
      `;
    }

    this.show(header, rows);
  }
}
