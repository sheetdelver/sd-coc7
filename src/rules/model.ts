export type CellState = 'source' | 'calculated' | 'pending' | 'missing';
export type Difficulty = 'regular' | 'hard' | 'extreme';
export type Degree = 'critical' | 'extreme' | 'hard' | 'regular' | 'failure' | 'fumble';

export type PercentileGrade = {
    ok: true;
    roll: number;
    difficulty: Difficulty;
    degree: Degree;
    success: boolean;
    target: number;
    full: number;
    half: number;
    fifth: number;
    pushed: boolean;
} | {
    ok: false;
    reason: string;
};

export interface TrackedNumber {
    value: number | null;
    state: CellState;
    note: string | null;
}

export interface DamageBonus extends TrackedNumber {
    /** Dice or signed integer text, when known. */
    formula: string | null;
}

export interface InvestigatorModel {
    schema: 1;
    luckRecovery?: { enabled: boolean | null; pulp: boolean | null };
    development: { phase: boolean | null; marking: boolean | null };
    name: string;
    type: string;
    occupation: string | null;
    age: string | null;
    pronouns: string | null;
    money: import('./shared/possessions').Money;
    credit: import('./shared/possessions').CreditBand[];
    possessions: import('./shared/possessions').Possession[];
    mythos: { skill: number; hardened: boolean; experienced: boolean };
    sanityEvents: import('./shared/sanity').SanityEvent[];
    characteristics: import('./shared/characteristics').CharacteristicScore[];
    skills: import('./shared/skills').SkillScore[];
    resources: {
        hp: { value: TrackedNumber; max: TrackedNumber };
        mp: { value: TrackedNumber; max: TrackedNumber };
        luck: TrackedNumber;
        san: { value: TrackedNumber; max: TrackedNumber; dailyLoss: TrackedNumber; dailyLimit: TrackedNumber };
        movement: TrackedNumber;
        damageBonus: DamageBonus;
        build: TrackedNumber;
    };
    weapons: import('./shared/weapons').WeaponScore[];
    conditions: import('./shared/conditions').ConditionScore[];
    issues: string[];
}
