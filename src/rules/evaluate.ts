import { luckRecoverySettings } from './shared/luck-recovery';
import { readCharacteristics } from './shared/characteristics';
import { readConditions } from './shared/conditions';
import { readResources } from './shared/derived';
import { mythosTotal, readMythosFlags, readSanityAuto, readSanityEvents, readSanityNumbers, sanityMaximum } from './shared/sanity';
import { readSkills } from './shared/skills';
import { readCreditBands, readMoney, readPossessions } from './shared/possessions';
import { readWeapons } from './shared/weapons';
import type { InvestigatorModel } from './model';
import { asRecord, finiteNumber, text } from './shared/source';
import type { ModuleWorldSnapshot } from '@sheet-delver/sdk';
import { developmentSettings } from './shared/world-settings';

/** Read one immutable actor source. Does not write derived numbers back onto it. */
export function evaluateInvestigator(actor: unknown, world?: Readonly<ModuleWorldSnapshot>): InvestigatorModel {
    const record = actor && typeof actor === 'object' ? actor as Record<string, unknown> : {};
    const scores = readCharacteristics(record.system);
    const skills = readSkills(record.items);
    const resources = readResources({ type: record.type, system: record.system }, scores);
    const mythos = mythosTotal(record.items, skills);
    const sanity = readSanityNumbers(record.system);
    resources.san.max = sanityMaximum(sanity.max, readSanityAuto(record.system), mythos);
    const issues = skills.filter((skill) => skill.note).map((skill) => `${skill.name}: ${skill.note}`);
    const infos = asRecord(asRecord(record.system)?.infos);
    return {
        schema: 1,
        luckRecovery: luckRecoverySettings(world),
        development: developmentSettings(world),
        name: text(record.name) ?? 'Investigator',
        type: typeof record.type === 'string' ? record.type : 'character',
        occupation: text(infos?.occupation),
        age: label(infos?.age),
        pronouns: text(infos?.sex),
        money: readMoney(record.system),
        credit: readCreditBands(record.system),
        possessions: readPossessions(record.items),
        mythos: { skill: mythos, ...readMythosFlags(record.system) },
        sanityEvents: readSanityEvents(record.system),
        characteristics: scores,
        skills,
        resources,
        weapons: readWeapons(record.items, skills, resources.damageBonus.formula),
        conditions: readConditions(record.system),
        issues,
    };
}

function label(value: unknown): string | null {
    const written = text(value);
    if (written !== null) return written;
    const number = finiteNumber(value);
    return number === null ? null : String(number);
}
