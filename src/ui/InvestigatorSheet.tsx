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
    const field = 'flex min-w-0 flex-col gap-1 text-xs uppercase tracking-widest text-[#6e6458]';
    const control = 'min-h-9 w-full border-b border-[#d9d0c2] bg-transparent px-0 font-serif text-base normal-case tracking-normal text-[#2c241c]';

    return (
        <article className="mx-auto max-w-5xl bg-[#f7f1e6] px-4 py-6 font-serif text-[#2c241c] sm:px-6 md:px-8">
            <header className="flex items-end gap-4 border-b border-[#e4d9c8] pb-4">
                <img className="h-20 w-16 shrink-0 object-cover object-top sm:h-24 sm:w-20" src={portrait} alt="" width={80} height={96} />
                <div className="min-w-0">
                    <h1 className="truncate text-3xl font-normal leading-none sm:text-4xl">{name}</h1>
                    <p className="mt-2 text-sm text-[#6e6458]">{model?.occupation ?? 'Occupation unset'} · Age {model?.age ?? '—'}</p>
                </div>
            </header>
            <nav className="mt-4 flex gap-5 overflow-x-auto border-b border-[#e4d9c8] text-sm" aria-label="Sheet sections">
                {TABS.map(([id, label]) => (
                    <button key={id} type="button" className={`-mb-px shrink-0 border-b-2 py-2 ${tab === id ? 'border-[#6b5344] text-[#2c241c]' : 'border-transparent text-[#6e6458]'}`} onClick={() => setTab(id)}>{label}</button>
                ))}
            </nav>
            {!model ? <p className="mt-6 text-[#6e6458]">The rules model is not on this actor yet.</p> : (
                <div className="mt-6">
                    {tab === 'investigator' && (
                        <div className="space-y-8">
                            <ul className="m-0 grid list-none grid-cols-4 gap-x-2 gap-y-5 p-0 sm:grid-cols-8">
                                {model.characteristics.map((row) => (
                                    <li key={row.key} className="text-center">
                                        <div className="text-[0.65rem] uppercase tracking-widest text-[#6e6458]">{row.abbr}</div>
                                        <div className="text-2xl leading-none">{showNumber(row.value)}</div>
                                        <div className="mt-1 text-xs text-[#8a7d6d]">{row.value === null ? 'Missing' : `${row.half} / ${row.fifth}`}</div>
                                        <button type="button" className="mt-1 text-xs text-[#6b5344] underline disabled:no-underline disabled:opacity-40" onClick={() => void onRoll('characteristic', row.key)} disabled={row.value === null}>Check</button>
                                    </li>
                                ))}
                            </ul>
                            <div className="grid gap-4 sm:grid-cols-2">
                                {([
                                    ['Hit points', model.resources.hp.value.value, model.resources.hp.max.value],
                                    ['Magic points', model.resources.mp.value.value, model.resources.mp.max.value],
                                    ['Luck', model.resources.luck.value, null],
                                    ['Sanity', model.resources.san.value.value, model.resources.san.max.value],
                                ] as const).map(([label, current, max]) => (
                                    <div key={label}>
                                        <div className="flex justify-between text-sm"><span>{label}</span><span>{max === null ? showNumber(current) : `${showNumber(current)} / ${showNumber(max)}`}</span></div>
                                        <div className="mt-1 h-1 bg-[#e4d9c8]" aria-hidden="true"><span className="block h-full bg-[#6b5344]" style={{ width: max === null ? (current === null ? '0%' : '100%') : trackWidth(current, max) }} /></div>
                                    </div>
                                ))}
                            </div>
                            <p className="text-sm text-[#6e6458]">Move {showNumber(model.resources.movement.value)} · Damage bonus {model.resources.damageBonus.formula ?? '—'} · Build {showNumber(model.resources.build.value)}</p>
                            {model.resources.hp.max.note ? <p className="text-xs text-[#8a7d6d]">{model.resources.hp.max.note}</p> : null}
                        </div>
                    )}
                    {tab === 'skills' && (
                        model.skills.length === 0 ? <p className="text-[#6e6458]">No skill items on this actor.</p> : (
                            <ul className="m-0 divide-y divide-[#e4d9c8] p-0">
                                {model.skills.map((skill) => (
                                    <li key={skill.id} className="flex items-baseline justify-between gap-3 py-2">
                                        <span className="min-w-0 flex-1">{skill.name}</span>
                                        <span className="shrink-0 text-right"><span>{showNumber(skill.total)}</span><span className="ml-3 text-sm text-[#8a7d6d]">{skill.total === null ? 'Missing' : `${skill.half} / ${skill.fifth}`}</span></span>
                                        <button type="button" className="shrink-0 text-sm text-[#6b5344] underline disabled:no-underline disabled:opacity-40" onClick={() => void onRoll('skill', skill.id)} disabled={skill.total === null}>Check</button>
                                    </li>
                                ))}
                            </ul>
                        )
                    )}
                    {tab === 'combat' && (
                        <div className="space-y-8">
                            {model.weapons.length === 0 ? <p className="text-[#6e6458]">No weapons on this actor.</p> : (
                                <ul className="m-0 divide-y divide-[#e4d9c8] p-0">
                                    {model.weapons.map((weapon) => (
                                        <li key={weapon.id} className="grid gap-1 py-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                                            <span>{weapon.name}{weapon.skillName ? <span className="text-[#6e6458]"> · {weapon.skillName} {showNumber(weapon.skillTotal)}</span> : null}</span>
                                            <span className="text-sm text-[#6e6458]">Damage {weapon.damage.normal ?? '—'} · Malfunction {weapon.malfunction ?? '—'}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
                                {model.conditions.map((condition) => (
                                    <li key={condition.key}>
                                        <label className="flex items-center gap-2 text-sm">
                                            <input className="h-4 w-4" type="checkbox" checked={condition.value} disabled={!isOwner} onChange={(event) => void onUpdate(`system.conditions.${condition.key}.value`, event.target.checked)} />
                                            {condition.label}{condition.detail ? ` (${condition.detail})` : ''}
                                        </label>
                                    </li>
                                ))}
                            </ul>
                            <div className="grid gap-4 md:grid-cols-3">
                                <label className={field}>Score
                                    <select className={control} value={target} onChange={(event) => setTarget(event.target.value)}>
                                        {model.characteristics.map((row) => <option key={row.key} value={`characteristic:${row.key}`}>{row.label}</option>)}
                                        {model.skills.map((skill) => <option key={skill.id} value={`skill:${skill.id}`}>{skill.name}</option>)}
                                        <option value="sanity">Sanity</option>
                                        {model.weapons.map((weapon) => <option key={weapon.id} value={`weapon:${weapon.id}`}>{weapon.name}</option>)}
                                    </select>
                                </label>
                                <label className={field}>Difficulty
                                    <select className={control} value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty)}>
                                        {DIFFICULTIES.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
                                    </select>
                                </label>
                                <label className={field}>d100
                                    <input className={control} inputMode="numeric" value={rollText} onChange={(event) => setRollText(event.target.value)} />
                                </label>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm">
                                <button type="button" className="text-[#6b5344] underline" onClick={() => gradeRoll(false)}>Grade</button>
                                <button type="button" className="text-[#6b5344] underline disabled:no-underline disabled:opacity-40" onClick={() => gradeRoll(true)} disabled={!grade || !canPush(grade, scoreFor(target).pushable)}>Grade as push</button>
                                <button type="button" className="text-[#6b5344] underline" onClick={() => {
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
                            {note ? <p className="text-sm text-[#6e6458]">{note}</p> : null}
                            {selectedWeapon ? (
                                <div className="space-y-2 text-sm text-[#6e6458]">
                                    <label className={field}>Range
                                        <select className={control} value={band} onChange={(event) => setBand(event.target.value as 'normal' | 'long' | 'extreme')}>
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
                            <div className="grid gap-4 border-t border-[#e4d9c8] pt-4 sm:grid-cols-2">
                                <label className={field}>Sanity loss
                                    <input className={control} inputMode="numeric" value={sanityLoss} onChange={(event) => setSanityLoss(event.target.value)} />
                                </label>
                                <div className="flex items-end">
                                    <button type="button" className="text-sm text-[#6b5344] underline disabled:opacity-40" disabled={!isOwner} onClick={() => {
                                        const result = applySanityLoss(model.resources.san.value.value, model.resources.san.dailyLoss.value, model.resources.san.dailyLimit.value, Number(sanityLoss));
                                        if (!result.ok) {
                                            setNote(result.reason);
                                            return;
                                        }
                                        void onUpdate('system.attribs.san.value', result.san);
                                        void onUpdate('system.attribs.san.dailyLoss', result.dailyLoss);
                                        setNote(result.capped ? `Loss capped at ${result.applied}.` : `Applied ${result.applied}.`);
                                    }}>Apply</button>
                                    <span className="ml-3 text-xs text-[#8a7d6d]">Today {showNumber(model.resources.san.dailyLoss.value)} of {showNumber(model.resources.san.dailyLimit.value)}</span>
                                </div>
                                <label className={field}>Damage from one hit
                                    <input className={control} inputMode="numeric" value={damage} onChange={(event) => setDamage(event.target.value)} />
                                </label>
                                <div className="flex items-end">
                                    <button type="button" className="text-sm text-[#6b5344] underline disabled:opacity-40" disabled={!isOwner} onClick={() => {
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
                    {tab === 'gear' && <p className="text-[#6e6458]">Carried gear is not read yet. Weapons stay on Combat.</p>}
                    {tab === 'story' && (
                        <div className="space-y-6">
                            {notes.length === 0 ? <p className="text-[#6e6458]">No backstory is stored on this actor.</p> : notes.map((entry) => (
                                <section key={`${entry.label}:${entry.text.slice(0, 24)}`}>
                                    <h2 className="text-xs uppercase tracking-widest text-[#6e6458]">{entry.label}</h2>
                                    <p className="mt-2 whitespace-pre-wrap leading-relaxed">{entry.text}</p>
                                </section>
                            ))}
                            <ul className="m-0 list-none space-y-1 p-0 text-sm text-[#8a7d6d]">
                                {SHEET_SECTIONS.filter((section) => section.state === 'pending').map((section) => (
                                    <li key={section.id}>{section.title} is not in this version.</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
            <footer className="mt-10 border-t border-[#e4d9c8] pt-3 text-xs text-[#8a7d6d]">Free, non-commercial, open-source fan project. Works with the community CoC7 system for Foundry VTT. Not official and not endorsed by Chaosium.</footer>
        </article>
    );
}
