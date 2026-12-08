import { useState } from 'react';
import type { Difficulty, InvestigatorModel, PercentileGrade } from '../rules/model';
import { canPush, gradePercentile } from '../rules/shared/checks';
import { spendLuck } from '../rules/shared/luck';
import { applySanityLoss } from '../rules/shared/sanity';
import { applyDamage } from '../rules/shared/conditions';
import { damageLine, weaponMalfunction } from '../rules/shared/weapons';
import { SHEET_SECTIONS } from '../rules/catalog';

export interface SheetNote {
    label: string;
    text: string;
}

export interface InvestigatorSheetProps {
    name: string;
    portrait: string;
    isOwner: boolean;
    notes: SheetNote[];
    model: InvestigatorModel | null;
    onRoll: (type: string, key: string) => Promise<void>;
    onUpdate: (path: string, value: unknown) => Promise<void>;
}

const TABS = [
    ['investigator', 'Investigator'],
    ['skills', 'Skills'],
    ['combat', 'Combat'],
    ['gear', 'Gear'],
    ['story', 'Backstory'],
] as const;

type Tab = (typeof TABS)[number][0];
const DIFFICULTIES: Difficulty[] = ['regular', 'hard', 'extreme'];

function showNumber(value: number | null): string {
    return value === null ? '—' : String(value);
}

function trackWidth(current: number | null, max: number | null): string {
    if (current === null || max === null || max <= 0) return '0%';
    return `${Math.max(0, Math.min(100, (current / max) * 100))}%`;
}

export function InvestigatorSheet({ name, portrait, isOwner, notes, model, onRoll, onUpdate }: InvestigatorSheetProps) {
    const [tab, setTab] = useState<Tab>('investigator');
    const [target, setTarget] = useState('characteristic:str');
    const [difficulty, setDifficulty] = useState<Difficulty>('regular');
    const [rollText, setRollText] = useState('');
    const [grade, setGrade] = useState<PercentileGrade | null>(null);
    const [note, setNote] = useState<string | null>(null);
    const [sanityLoss, setSanityLoss] = useState('1');
    const [damage, setDamage] = useState('1');
    const [band, setBand] = useState<'normal' | 'long' | 'extreme'>('normal');

    const scoreFor = (key: string): { full: number | null; pushable: boolean } => {
        if (!model) return { full: null, pushable: false };
        if (key.startsWith('characteristic:')) {
            const row = model.characteristics.find((entry) => entry.key === key.slice('characteristic:'.length));
            return { full: row?.value ?? null, pushable: true };
        }
        if (key.startsWith('skill:')) {
            const row = model.skills.find((entry) => entry.id === key.slice('skill:'.length));
            return { full: row?.total ?? null, pushable: row?.pushable === true };
        }
        if (key.startsWith('weapon:')) {
            const weapon = model.weapons.find((entry) => entry.id === key.slice('weapon:'.length));
            return { full: weapon?.skillTotal ?? null, pushable: false };
        }
        if (key === 'sanity') return { full: model.resources.san.value.value, pushable: false };
        return { full: null, pushable: false };
    };

    const gradeRoll = (pushed: boolean) => {
        const full = scoreFor(target).full;
        const roll = Number(rollText);
        if (full === null) {
            setGrade({ ok: false, reason: 'That score is not available.' });
            return;
        }
        setGrade(gradePercentile(full, roll, difficulty, pushed));
        setNote(null);
    };

    const selectedWeapon = model?.weapons.find((weapon) => weapon.id === target.slice('weapon:'.length));

    return (
        <article className="mx-auto max-w-5xl bg-white px-4 py-6 font-serif text-neutral-900">
            <header className="flex items-end gap-4 border-b border-neutral-200 pb-4">
                <img className="h-20 w-16 shrink-0 object-cover" src={portrait} alt="" width={80} height={96} />
                <div className="min-w-0">
                    <h1 className="truncate text-3xl font-normal leading-none">{name}</h1>
                    <p className="mt-2 text-sm text-neutral-600">{model?.occupation ?? 'Occupation unset'} · Age {model?.age ?? '—'}</p>
                </div>
            </header>
            <nav className="mt-4 flex gap-3 overflow-x-auto border-b border-neutral-200 text-sm" aria-label="Sheet sections">
                {TABS.map(([id, label]) => (
                    <button key={id} type="button" className={tab === id ? 'shrink-0 border-b-2 border-neutral-900 py-2 text-neutral-900' : 'shrink-0 border-b-2 border-transparent py-2 text-neutral-500'} onClick={() => setTab(id)}>{label}</button>
                ))}
            </nav>
            {!model ? <p className="mt-6 text-neutral-600">The rules model is not on this actor yet.</p> : (
                <div className="mt-6">
                    {tab === 'investigator' && (
                        <div className="space-y-8">
                            <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                                {model.characteristics.map((row) => (
                                    <li key={row.key} className="text-center">
                                        <div className="text-xs uppercase tracking-widest text-neutral-500">{row.abbr}</div>
                                        <div className="text-2xl leading-none">{showNumber(row.value)}</div>
                                        <div className="mt-1 text-xs text-neutral-500">{row.value === null ? 'Missing' : `${row.half} / ${row.fifth}`}</div>
                                        <button type="button" className="mt-1 text-xs text-neutral-900 underline" onClick={() => void onRoll('characteristic', row.key)} disabled={row.value === null}>Check</button>
                                    </li>
                                ))}
                            </ul>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {([
                                    ['Hit points', model.resources.hp.value.value, model.resources.hp.max.value],
                                    ['Magic points', model.resources.mp.value.value, model.resources.mp.max.value],
                                    ['Luck', model.resources.luck.value, null],
                                    ['Sanity', model.resources.san.value.value, model.resources.san.max.value],
                                ] as const).map(([label, current, max]) => (
                                    <div key={label}>
                                        <div className="flex justify-between text-sm"><span>{label}</span><span>{max === null ? showNumber(current) : `${showNumber(current)} / ${showNumber(max)}`}</span></div>
                                        <div className="mt-1 h-2 w-full bg-neutral-200" aria-hidden="true"><span className="block h-full bg-neutral-900" style={{ width: max === null ? (current === null ? '0%' : '100%') : trackWidth(current, max) }} /></div>
                                    </div>
                                ))}
                            </div>
                            <p className="text-sm text-neutral-600">Move {showNumber(model.resources.movement.value)} · Damage bonus {model.resources.damageBonus.formula ?? '—'} · Build {showNumber(model.resources.build.value)}</p>
                            {model.resources.hp.max.note ? <p className="text-xs text-neutral-500">{model.resources.hp.max.note}</p> : null}
                        </div>
                    )}
                    {tab === 'skills' && (
                        model.skills.length === 0 ? <p className="text-neutral-600">No skill items on this actor.</p> : (
                            <ul className="border-t border-neutral-200">
                                {model.skills.map((skill) => (
                                    <li key={skill.id} className="flex items-baseline justify-between gap-3 border-b border-neutral-200 py-2">
                                        <span className="min-w-0 flex-1">{skill.name}</span>
                                        <span className="shrink-0 text-right text-sm text-neutral-500">{showNumber(skill.total)} {skill.total === null ? '' : `${skill.half} / ${skill.fifth}`}</span>
                                        <button type="button" className="shrink-0 text-sm text-neutral-900 underline" onClick={() => void onRoll('skill', skill.id)} disabled={skill.total === null}>Check</button>
                                    </li>
                                ))}
                            </ul>
                        )
                    )}
                    {tab === 'combat' && (
                        <div className="space-y-8">
                            {model.weapons.length === 0 ? <p className="text-neutral-600">No weapons on this actor.</p> : (
                                <ul className="border-t border-neutral-200">
                                    {model.weapons.map((weapon) => (
                                        <li key={weapon.id} className="grid grid-cols-1 gap-1 border-b border-neutral-200 py-3 sm:grid-cols-2">
                                            <span>{weapon.name}{weapon.skillName ? <span className="text-neutral-600"> · {weapon.skillName} {showNumber(weapon.skillTotal)}</span> : null}</span>
                                            <span className="text-sm text-neutral-600">Damage {weapon.damage.normal ?? '—'} · Malfunction {weapon.malfunction ?? '—'}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {model.conditions.map((condition) => (
                                    <li key={condition.key}>
                                        <label className="flex items-center gap-2 text-sm">
                                            <input className="h-4 w-4" type="checkbox" checked={condition.value} disabled={!isOwner} onChange={(event) => void onUpdate(`system.conditions.${condition.key}.value`, event.target.checked)} />
                                            {condition.label}{condition.detail ? ` (${condition.detail})` : ''}
                                        </label>
                                    </li>
                                ))}
                            </ul>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <label className="flex flex-col gap-1 text-xs uppercase tracking-widest text-neutral-500">Score
                                    <select className="w-full border-b border-neutral-200 bg-white py-2 text-sm text-neutral-900" value={target} onChange={(event) => setTarget(event.target.value)}>
                                        {model.characteristics.map((row) => <option key={row.key} value={`characteristic:${row.key}`}>{row.label}</option>)}
                                        {model.skills.map((skill) => <option key={skill.id} value={`skill:${skill.id}`}>{skill.name}</option>)}
                                        <option value="sanity">Sanity</option>
                                        {model.weapons.map((weapon) => <option key={weapon.id} value={`weapon:${weapon.id}`}>{weapon.name}</option>)}
                                    </select>
                                </label>
                                <label className="flex flex-col gap-1 text-xs uppercase tracking-widest text-neutral-500">Difficulty
                                    <select className="w-full border-b border-neutral-200 bg-white py-2 text-sm text-neutral-900" value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty)}>
                                        {DIFFICULTIES.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
                                    </select>
                                </label>
                                <label className="flex flex-col gap-1 text-xs uppercase tracking-widest text-neutral-500">d100
                                    <input className="w-full border-b border-neutral-200 bg-white py-2 text-sm text-neutral-900" inputMode="numeric" value={rollText} onChange={(event) => setRollText(event.target.value)} />
                                </label>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm">
                                <button type="button" className="text-sm text-neutral-900 underline" onClick={() => gradeRoll(false)}>Grade</button>
                                <button type="button" className="text-sm text-neutral-900 underline" onClick={() => gradeRoll(true)} disabled={!grade || !canPush(grade, scoreFor(target).pushable)}>Grade as push</button>
                                <button type="button" className="text-sm text-neutral-900 underline" onClick={() => {
                                    if (!grade) return;
                                    const spent = spendLuck(grade, model.resources.luck.value, target !== 'characteristic:lck');
                                    if (!spent.ok) {
                                        setNote(spent.reason);
                                        return;
                                    }
                                    setGrade(spent.grade);
                                    setNote(spent.spent === 0 ? 'No luck was required.' : `Spent ${spent.spent} luck. ${spent.remaining} remains.`);
                                    if (isOwner && spent.spent > 0) void onUpdate('system.attribs.lck.value', spent.remaining);
                                }}>Spend luck</button>
                            </div>
                            {grade ? <p>{grade.ok ? `${grade.pushed ? 'Pushed ' : ''}${grade.degree}, ${grade.success ? 'success' : 'no success'}` : grade.reason}</p> : null}
                            {note ? <p className="text-sm text-neutral-600">{note}</p> : null}
                            {selectedWeapon ? (
                                <div className="space-y-2 text-sm text-neutral-600">
                                    <label className="flex flex-col gap-1 text-xs uppercase tracking-widest text-neutral-500">Range
                                        <select className="w-full border-b border-neutral-200 bg-white py-2 text-sm text-neutral-900" value={band} onChange={(event) => setBand(event.target.value as 'normal' | 'long' | 'extreme')}>
                                            <option value="normal">normal</option>
                                            <option value="long">long</option>
                                            <option value="extreme">extreme</option>
                                        </select>
                                    </label>
                                    <p>Damage {damageLine(selectedWeapon.damage[band], selectedWeapon.damageBonus, model.resources.damageBonus.formula) ?? '—'} · Ammunition {selectedWeapon.ammo ?? '—'}</p>
                                    {selectedWeapon.halfBonusNote ? <p>{selectedWeapon.halfBonusNote}</p> : null}
                                    {grade?.ok ? <p>{weaponMalfunction(grade.roll, selectedWeapon.malfunction) ? 'The weapon malfunctions on this roll.' : 'No malfunction on this roll.'}</p> : null}
                                </div>
                            ) : null}
                            <div className="grid grid-cols-1 gap-4 border-t border-neutral-200 pt-4 sm:grid-cols-2">
                                <label className="flex flex-col gap-1 text-xs uppercase tracking-widest text-neutral-500">Sanity loss
                                    <input className="w-full border-b border-neutral-200 bg-white py-2 text-sm text-neutral-900" inputMode="numeric" value={sanityLoss} onChange={(event) => setSanityLoss(event.target.value)} />
                                </label>
                                <div className="flex items-end gap-3">
                                    <button type="button" className="text-sm text-neutral-900 underline" disabled={!isOwner} onClick={() => {
                                        const result = applySanityLoss(model.resources.san.value.value, model.resources.san.dailyLoss.value, model.resources.san.dailyLimit.value, Number(sanityLoss));
                                        if (!result.ok) {
                                            setNote(result.reason);
                                            return;
                                        }
                                        void onUpdate('system.attribs.san.value', result.san);
                                        void onUpdate('system.attribs.san.dailyLoss', result.dailyLoss);
                                        setNote(result.capped ? `Loss capped at ${result.applied}.` : `Applied ${result.applied}.`);
                                    }}>Apply</button>
                                    <span className="text-xs text-neutral-500">Today {showNumber(model.resources.san.dailyLoss.value)} of {showNumber(model.resources.san.dailyLimit.value)}</span>
                                </div>
                                <label className="flex flex-col gap-1 text-xs uppercase tracking-widest text-neutral-500">Damage from one hit
                                    <input className="w-full border-b border-neutral-200 bg-white py-2 text-sm text-neutral-900" inputMode="numeric" value={damage} onChange={(event) => setDamage(event.target.value)} />
                                </label>
                                <div className="flex items-end">
                                    <button type="button" className="text-sm text-neutral-900 underline" disabled={!isOwner} onClick={() => {
                                        const result = applyDamage(model.resources.hp.value.value, model.resources.hp.max.value, Number(damage));
                                        if (!result.ok) {
                                            setNote(result.reason);
                                            return;
                                        }
                                        void onUpdate('system.attribs.hp.value', result.hp);
                                        if (result.majorWound) void onUpdate('system.conditions.criticalWounds.value', true);
                                        if (result.unconscious) void onUpdate('system.conditions.unconscious.value', true);
                                        if (result.dying) void onUpdate('system.conditions.dying.value', true);
                                        setNote(`Hit points ${result.hp}.${result.majorWound ? ' Major wound.' : ''}${result.dying ? ' Dying.' : ''}`);
                                    }}>Apply damage</button>
                                </div>
                            </div>
                        </div>
                    )}
                    {tab === 'gear' && <p className="text-neutral-600">Carried gear is not read yet. Weapons stay on Combat.</p>}
                    {tab === 'story' && (
                        <div className="space-y-6">
                            {notes.length === 0 ? <p className="text-neutral-600">No backstory is stored on this actor.</p> : notes.map((entry) => (
                                <section key={`${entry.label}:${entry.text.slice(0, 24)}`}>
                                    <h2 className="text-xs uppercase tracking-widest text-neutral-500">{entry.label}</h2>
                                    <p className="mt-2 whitespace-pre-wrap leading-relaxed">{entry.text}</p>
                                </section>
                            ))}
                            <ul className="space-y-1 text-sm text-neutral-500">
                                {SHEET_SECTIONS.filter((section) => section.state === 'pending').map((section) => (
                                    <li key={section.id}>{section.title} is not in this version.</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
            <footer className="mt-6 border-t border-neutral-200 pt-3 text-xs text-neutral-500">Free, non-commercial, open-source fan project. Works with the community CoC7 system for Foundry VTT. Not official and not endorsed by Chaosium.</footer>
        </article>
    );
}
