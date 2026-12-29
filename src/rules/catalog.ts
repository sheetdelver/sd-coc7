/** Section ids the sheet understands. A pending section is visible and not implemented. */
export const SHEET_SECTIONS = [
    { id: 'characteristics', title: 'Characteristics', state: 'ready' },
    { id: 'skills', title: 'Skills', state: 'ready' },
    { id: 'checks', title: 'Percentile checks', state: 'ready' },
    { id: 'resources', title: 'Resources', state: 'ready' },
    { id: 'push', title: 'Pushed rolls', state: 'ready' },
    { id: 'luck', title: 'Luck', state: 'ready' },
    { id: 'sanity', title: 'Sanity', state: 'ready' },
    { id: 'weapons', title: 'Weapons', state: 'ready' },
    { id: 'gear', title: 'Gear, money, and carried items', state: 'ready' },
    { id: 'conditions', title: 'Conditions', state: 'ready' },
    { id: 'opposed', title: 'Opposed and combined rolls', state: 'pending' },
    { id: 'spells', title: 'Spell, talent, and status names', state: 'ready' },
    { id: 'creation', title: 'Investigator creation', state: 'pending' },
    { id: 'chase', title: 'Chases', state: 'pending' },
] as const;
