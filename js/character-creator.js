/**
 * Character Creator — Creed & Trait selection system
 * Expandable to support additional creeds, traits, and visual customization.
 */

// ─── Creed Definitions ──────────────────────────────────────────
export const CREEDS = [
  {
    id: 'human',
    name: 'Wanderer',
    description: 'Balanced and adaptable. No stat modifiers.',
    lore: 'No creed, no master. The wanderer walks their own path.',
    modifiers: {},
    color: '#e0d6c8',
  },
  {
    id: 'dwarf',
    name: 'Ironclad',
    description: '+2 Defense, -1 Damage. Sturdy and resilient.',
    lore: 'Forged in discipline, the Ironclad endure what others cannot.',
    modifiers: { bonusDefense: 2, bonusDamage: -1 },
    color: '#c8956e',
  },
  {
    id: 'elf',
    name: 'Shadowstep',
    description: '+1 Damage, -2 Max HP. Swift and precise.',
    lore: 'Strike first, strike true. The blade speaks before the tongue.',
    modifiers: { bonusDamage: 1, maxHpMod: -2 },
    color: '#7ec8a0',
  },
  {
    id: 'orc',
    name: 'Berserker',
    description: '+3 Damage, -3 Defense. Raw brutality.',
    lore: 'Pain is fuel. Every wound feeds the fury within.',
    modifiers: { bonusDamage: 3, bonusDefense: -3 },
    color: '#6b8a3d',
  },
  {
    id: 'undead',
    name: 'Unyielding',
    description: '+5 Max HP, -1 Damage. Hard to put down.',
    lore: 'The body breaks, the spirit refuses. They simply do not fall.',
    modifiers: { maxHpMod: 5, bonusDamage: -1 },
    color: '#8a7fbf',
  },
];

// ─── Trait Definitions ───────────────────────────────────────────
export const TRAITS = [
  {
    id: 'lucky',
    name: 'Lucky',
    description: '+5% gold variant chance.',
    icon: '🍀',
    modifiers: { goldChanceBonus: 0.05 },
  },
  {
    id: 'tough',
    name: 'Tough',
    description: '+5 Max HP.',
    icon: '💪',
    modifiers: { maxHpMod: 5 },
  },
  {
    id: 'aggressive',
    name: 'Aggressive',
    description: '+1 base damage.',
    icon: '🗡️',
    modifiers: { bonusDamage: 1 },
  },
  {
    id: 'cautious',
    name: 'Cautious',
    description: '+1 defense.',
    icon: '🛡️',
    modifiers: { bonusDefense: 1 },
  },
  {
    id: 'greedy',
    name: 'Greedy',
    description: '10% shop discount.',
    icon: '💰',
    modifiers: { shopDiscount: 0.10 },
  },
  {
    id: 'quick',
    name: 'Quick',
    description: '+5% dodge chance.',
    icon: '⚡',
    modifiers: { dodgeBonus: 0.05 },
  },
];

/**
 * Render the character creator UI into a container element.
 * @param {HTMLElement} container
 * @param {Function} onComplete - Called with { creed, trait } when selection is confirmed
 */
export function renderCharacterCreator(container, onComplete) {
  let selectedCreed = CREEDS[0];
  let selectedTrait = null;

  function render() {
    container.innerHTML = '';

    // Title
    const title = document.createElement('div');
    title.className = 'cc-title';
    title.textContent = 'Choose Your Champion';
    container.appendChild(title);

    // Creed selection
    const creedLabel = document.createElement('div');
    creedLabel.className = 'cc-section-label';
    creedLabel.textContent = 'Creed';
    container.appendChild(creedLabel);

    const creedGrid = document.createElement('div');
    creedGrid.className = 'cc-race-grid';
    CREEDS.forEach(creed => {
      const card = document.createElement('div');
      card.className = 'cc-race-card' + (selectedCreed?.id === creed.id ? ' selected' : '');
      card.style.borderColor = selectedCreed?.id === creed.id ? creed.color : '';
      card.innerHTML = `
        <div class="cc-race-name" style="color:${creed.color}">${creed.name}</div>
        <div class="cc-race-desc">${creed.description}</div>
        <div class="cc-race-lore">${creed.lore}</div>
      `;
      card.addEventListener('click', () => {
        selectedCreed = creed;
        render();
      });
      creedGrid.appendChild(card);
    });
    container.appendChild(creedGrid);

    // Trait selection
    const traitLabel = document.createElement('div');
    traitLabel.className = 'cc-section-label';
    traitLabel.textContent = 'Trait (Optional)';
    container.appendChild(traitLabel);

    const traitGrid = document.createElement('div');
    traitGrid.className = 'cc-trait-grid';
    TRAITS.forEach(trait => {
      const card = document.createElement('div');
      card.className = 'cc-trait-card' + (selectedTrait?.id === trait.id ? ' selected' : '');
      card.innerHTML = `
        <span class="cc-trait-icon">${trait.icon}</span>
        <span class="cc-trait-name">${trait.name}</span>
        <span class="cc-trait-desc">${trait.description}</span>
      `;
      card.addEventListener('click', () => {
        selectedTrait = selectedTrait?.id === trait.id ? null : trait;
        render();
      });
      traitGrid.appendChild(card);
    });
    container.appendChild(traitGrid);

    // Stats preview
    const preview = document.createElement('div');
    preview.className = 'cc-preview';
    const mods = { ...selectedCreed.modifiers };
    if (selectedTrait) {
      Object.entries(selectedTrait.modifiers).forEach(([k, v]) => {
        mods[k] = (mods[k] || 0) + v;
      });
    }
    const hp = 60 + (mods.maxHpMod || 0);
    const dmg = 5 + (mods.bonusDamage || 0);
    const def = 0 + (mods.bonusDefense || 0);
    preview.innerHTML = `
      <div class="cc-preview-title">Stats Preview</div>
      <div class="cc-preview-stats">
        <span>❤️ ${hp} HP</span>
        <span>⚔️ ${dmg} DMG</span>
        <span>🛡️ ${def} DEF</span>
      </div>
    `;
    container.appendChild(preview);

    // Begin button
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary cc-begin-btn';
    btn.innerHTML = '<span class="btn-icon">⚔️</span> Begin Adventure';
    btn.addEventListener('click', () => {
      onComplete({ race: selectedCreed, trait: selectedTrait });
    });
    container.appendChild(btn);
  }

  render();
}
