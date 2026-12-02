import { useState } from 'react';
import type { Difficulty } from '../rules/model';
import type { InvestigatorModel, PercentileGrade } from '../rules/model';
import { canPush, gradePercentile } from '../rules/shared/checks';
import { spendLuck } from '../rules/shared/luck';
import { applySanityLoss, gradeSanity } from '../rules/shared/sanity';
import { applyDamage } from '../rules/shared/conditions';
import { damageLine, weaponMalfunction } from '../rules/shared/weapons';
import { SHEET_SECTIONS } from '../rules/catalog';

export interface InvestigatorSheetProps {
    name: string;
    portrait: string;
    isOwner: boolean;
    model: InvestigatorModel | null;
    onRoll: (type: string, key: string) => Promise<void>;
    onUpdate: (path: string, value: unknown) => Promise<void>;
}

const DIFFICULTIES: Difficulty[] = ['regular', 'hard', 'extreme'];

function showNumber(value: number | null): string {
    return value === null ? '—' : String(value);
}

function trackWidth(current: number | null, max: number | null): string {
    if (current === null || max === null || max <= 0) return '0%';
    return `${Math.max(0, Math.min(100, (current / max) * 100))}%`;
}

export function InvestigatorSheet({ name, portrait, isOwner, model, onRoll, onUpdate }: InvestigatorSheetProps) {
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
    const ink = 'cursor-pointer border border-[#24180f] bg-[#fffaf1] px-2 py-1 font-mono text-[0.68rem] uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-40';
    const field = 'flex min-w-0 flex-col gap-1 font-mono text-[0.68rem] uppercase tracking-wider';
    const control = 'min-h-8 w-full border border-[#24180f] bg-[#fffaf1] px-1 font-mono text-sm normal-case';
    const heading = 'm-0 font-serif text-base font-semibold tracking-wide text-[#24180f]';

    return (
        <div className="sdk-module--coc7">
        <article className="dossier border border-[#5c4328] bg-[#f3e2c2] p-4 font-mono leading-snug text-[#24180f] shadow-[inset_0_0_0_0.35rem_#f7edd6,inset_0_0_0_0.45rem_#5c4328] md:p-6 xl:p-7">
            <header className="mast mb-4 grid grid-cols-[7.25rem_minmax(0,1fr)] items-end gap-4 border-b-2 border-[#24180f] pb-3 xl:grid-cols-[8rem_minmax(0,1fr)]">
                <img className="portrait block h-36 w-[7.25rem] max-w-[7.25rem] border border-[#24180f] bg-[#efe2c6] object-cover object-top shadow-[3px_3px_0_#cbb892] xl:h-40 xl:w-32 xl:max-w-32" src={portrait} alt="" width={116} height={144} />
                <div className="mast-copy">
                    <p className="dossier-kicker m-0 text-[0.68rem] uppercase tracking-widest">Investigator dossier</p>
                    <h1 className="my-1 font-serif text-3xl font-semibold leading-none">{name}</h1>
                    <p className="mast-line my-1 text-sm"><span className="mr-3 inline-block min-w-[6.5rem] text-[0.68rem] uppercase tracking-widest">Occupation</span> {model?.occupation ?? '—'}</p>
                    <p className="mast-line my-1 text-sm"><span className="mr-3 inline-block min-w-[6.5rem] text-[0.68rem] uppercase tracking-widest">Age</span> {model?.age ?? '—'}</p>
                    <p className="dossier-access mt-2 text-[0.68rem] uppercase tracking-widest">{isOwner ? 'Owner' : 'Observer'}</p>
                </div>
            </header>
            {!model ? <p className="dossier-placeholder m-0 border border-dashed border-[#6d5433] p-2">The rules model is not on this actor yet.</p> : (
                <div className="dossier-body flex flex-col gap-5">
                    <section className="flex flex-col gap-2 border border-[#6d5433] bg-[#fffaf0]/70 p-3">
                        <h2 className={heading}>Characteristics</h2>
                        <ul className="stat-grid m-0 grid list-none grid-cols-2 gap-2 p-0 md:grid-cols-4 xl:grid-cols-8">
                            {model.characteristics.map((row) => (
                                <li key={row.key} className="stat-box flex flex-col items-center gap-1 border border-[#6d5433] bg-[#fffaf0]/80 px-1 py-2 text-center">
                                    <span className="text-[0.68rem] uppercase tracking-widest">{row.abbr}</span>
                                    <strong className="text-2xl leading-none">{showNumber(row.value)}</strong>
                                    <small className="text-xs text-[#5c4630]">{row.value === null ? 'Missing' : `${row.half} / ${row.fifth}`}</small>
                                    <button type="button" className={ink} onClick={() => void onRoll('characteristic', row.key)} disabled={row.value === null}>Check</button>
                                </li>
                            ))}
                        </ul>
                    </section>
                    <section className="flex flex-col gap-2 border border-[#6d5433] bg-[#fffaf0]/70 p-3">
                        <h2 className={heading}>Resources</h2>
                        <div className="resource-list grid grid-cols-1 gap-2 md:grid-cols-4">
                            <div className="track border border-[#6d5433] bg-[#fffaf0]/80 px-2 py-1">
                                <div className="track-head flex items-center justify-between gap-2"><span className="text-[0.68rem] uppercase tracking-widest">Hit points</span><strong>{showNumber(model.resources.hp.value.value)} / {showNumber(model.resources.hp.max.value)}</strong></div>
                                <div className="track-rule mt-1 block h-2 border border-[#24180f] bg-[#f7f1e2]" aria-hidden="true"><span className="block h-full bg-[repeating-linear-gradient(90deg,#24180f_0_2px,transparent_2px_4px)]" style={{ width: trackWidth(model.resources.hp.value.value, model.resources.hp.max.value) }} /></div>
                            </div>
                            <div className="track border border-[#6d5433] bg-[#fffaf0]/80 px-2 py-1">
                                <div className="track-head flex items-center justify-between gap-2"><span className="text-[0.68rem] uppercase tracking-widest">Magic points</span><strong>{showNumber(model.resources.mp.value.value)} / {showNumber(model.resources.mp.max.value)}</strong></div>
                                <div className="track-rule mt-1 block h-2 border border-[#24180f] bg-[#f7f1e2]" aria-hidden="true"><span className="block h-full bg-[repeating-linear-gradient(90deg,#24180f_0_2px,transparent_2px_4px)]" style={{ width: trackWidth(model.resources.mp.value.value, model.resources.mp.max.value) }} /></div>
                            </div>
                            <div className="track border border-[#6d5433] bg-[#fffaf0]/80 px-2 py-1">
                                <div className="track-head flex items-center justify-between gap-2"><span className="text-[0.68rem] uppercase tracking-widest">Luck</span><strong>{showNumber(model.resources.luck.value)}</strong></div>
                                <div className="track-rule mt-1 block h-2 border border-[#24180f] bg-[#f7f1e2]" aria-hidden="true" />
                            </div>
                            <div className="track border border-[#6d5433] bg-[#fffaf0]/80 px-2 py-1">
                                <div className="track-head flex items-center justify-between gap-2"><span className="text-[0.68rem] uppercase tracking-widest">Sanity</span><strong>{showNumber(model.resources.san.value.value)} / {showNumber(model.resources.san.max.value)}</strong></div>
                                <div className="track-rule mt-1 block h-2 border border-[#24180f] bg-[#f7f1e2]" aria-hidden="true"><span className="block h-full bg-[repeating-linear-gradient(90deg,#24180f_0_2px,transparent_2px_4px)]" style={{ width: trackWidth(model.resources.san.value.value, model.resources.san.max.value) }} /></div>
                            </div>
                        </div>
                        <ul className="derived-row m-0 grid list-none grid-cols-3 gap-2 p-0">
                            <li className="flex flex-col items-center border border-[#6d5433] bg-[#fffaf0]/80 px-1 py-2 text-center"><span className="text-[0.68rem] uppercase tracking-widest">Move</span><strong className="text-2xl leading-none">{showNumber(model.resources.movement.value)}</strong></li>
                            <li className="flex flex-col items-center border border-[#6d5433] bg-[#fffaf0]/80 px-1 py-2 text-center"><span className="text-[0.68rem] uppercase tracking-widest">Damage bonus</span><strong className="text-2xl leading-none">{model.resources.damageBonus.formula ?? '—'}</strong></li>
                            <li className="flex flex-col items-center border border-[#6d5433] bg-[#fffaf0]/80 px-1 py-2 text-center"><span className="text-[0.68rem] uppercase tracking-widest">Build</span><strong className="text-2xl leading-none">{showNumber(model.resources.build.value)}</strong></li>
                        </ul>
                        {model.resources.hp.max.note ? <p className="dossier-note m-0 text-[0.68rem] uppercase tracking-widest">{model.resources.hp.max.note}</p> : null}
                    </section>
                    <section className="flex flex-col gap-2 border border-[#6d5433] bg-[#fffaf0]/70 p-3">
                        <h2 className={heading}>Skills</h2>
                            {model.skills.length === 0 ? <p className="dossier-placeholder m-0 border border-dashed border-[#6d5433] p-2">No skill items on this actor.</p> : (
                                <ul className="skill-list m-0 grid list-none grid-cols-1 gap-2 p-0 md:grid-cols-2 xl:grid-cols-3">
                                    {model.skills.map((skill) => (
                                        <li key={skill.id} className="skill-row grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-2 border border-[#6d5433] bg-[#fffaf0]/80 px-2 py-1">
                                            <span className="min-w-0">{skill.name}</span>
                                            <strong>{showNumber(skill.total)}</strong>
                                            <small className="text-xs text-[#5c4630]">{skill.total === null ? 'Missing' : `${skill.half} / ${skill.fifth}`}</small>
                                            <button type="button" className={ink} onClick={() => void onRoll('skill', skill.id)} disabled={skill.total === null}>Check</button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                        <section className="grade-panel grid grid-cols-1 gap-3 border border-[#6d5433] bg-[#fffaf0]/70 p-3 md:grid-cols-3">
                            <h2 className={`${heading} md:col-span-3`}>Grade a percentile</h2>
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
                            <button type="button" className={`${ink} md:col-span-3`} onClick={() => gradeRoll(false)}>Grade</button>
                            <button type="button" className={`${ink} md:col-span-3`} onClick={() => gradeRoll(true)} disabled={!grade || !canPush(grade, scoreFor(target).pushable)}>Grade as push</button>
                            <button type="button" className={`${ink} md:col-span-3`} onClick={() => {
                                if (!grade) return;
                                const spent = spendLuck(grade, model.resources.luck.value, target !== 'characteristic:lck');
                                if (!spent.ok) {
                                    setNote(spent.reason);
                                    return;
                                }
                                setGrade(spent.grade);
                                setNote(spent.spent === 0 ? 'No luck was required.' : `Spent ${spent.spent} luck. ${spent.remaining} remains.`);
                                if (isOwner && spent.spent > 0) void onUpdate('system.attribs.lck.value', spent.remaining);
                            }}>Spend luck to succeed</button>
                            {grade ? <p className="grade-result md:col-span-3">{grade.ok ? `${grade.pushed ? 'Pushed ' : ''}${grade.degree}, ${grade.success ? 'success' : 'no success'}` : grade.reason}</p> : null}
                            {note ? <p className="dossier-note m-0 text-[0.68rem] uppercase tracking-widest md:col-span-3">{note}</p> : null}
                            {selectedWeapon ? (
                                <div className="flex flex-col gap-2 md:col-span-3">
                                    <p>Malfunction {selectedWeapon.malfunction ?? '—'}; ammunition {selectedWeapon.ammo ?? '—'}</p>
                                    <label className={field}>Range
                                        <select className={control} value={band} onChange={(event) => setBand(event.target.value as 'normal' | 'long' | 'extreme')}>
                                            <option value="normal">normal</option>
                                            <option value="long">long</option>
                                            <option value="extreme">extreme</option>
                                        </select>
                                    </label>
                                    <p>Damage {damageLine(selectedWeapon.damage[band], selectedWeapon.damageBonus, model.resources.damageBonus.formula) ?? '—'}</p>
                                    {selectedWeapon.halfBonusNote ? <p className="dossier-placeholder m-0 border border-dashed border-[#6d5433] p-2">{selectedWeapon.halfBonusNote}</p> : null}
                                    {grade?.ok ? <p>{weaponMalfunction(grade.roll, selectedWeapon.malfunction) ? 'The weapon malfunctions on this roll.' : 'No malfunction on this roll.'}</p> : null}
                                </div>
                            ) : null}
                        </section>
                        <section className="flex flex-col gap-2 border border-[#6d5433] bg-[#fffaf0]/70 p-3">
                            <h2 className={heading}>Sanity loss</h2>
                            <p>Today {showNumber(model.resources.san.dailyLoss.value)} of limit {showNumber(model.resources.san.dailyLimit.value)}. A limit of zero means no cap is stored.</p>
                            <label className={field}>Loss
                                <input className={control} inputMode="numeric" value={sanityLoss} onChange={(event) => setSanityLoss(event.target.value)} />
                            </label>
                            <button type="button" className={ink} disabled={!isOwner} onClick={() => {
                                const result = applySanityLoss(model.resources.san.value.value, model.resources.san.dailyLoss.value, model.resources.san.dailyLimit.value, Number(sanityLoss));
                                if (!result.ok) {
                                    setNote(result.reason);
                                    return;
                                }
                                void onUpdate('system.attribs.san.value', result.san);
                                void onUpdate('system.attribs.san.dailyLoss', result.dailyLoss);
                                setNote(result.capped ? `Loss capped at ${result.applied}.` : `Applied ${result.applied}.`);
                            }}>Apply Sanity loss</button>
                        </section>
                        <section className="flex flex-col gap-2 border border-[#6d5433] bg-[#fffaf0]/70 p-3">
                            <h2 className={heading}>Conditions</h2>
                            <ul className="condition-list m-0 grid list-none grid-cols-1 gap-2 p-0 md:grid-cols-2">
                                {model.conditions.map((condition) => (
                                    <li key={condition.key}>
                                        <label className="flex items-center gap-2 text-sm normal-case tracking-normal">
                                            <input className="h-4 w-4" type="checkbox" checked={condition.value} disabled={!isOwner} onChange={(event) => void onUpdate(`system.conditions.${condition.key}.value`, event.target.checked)} />
                                            {condition.label}{condition.detail ? ` (${condition.detail})` : ''}
                                        </label>
                                    </li>
                                ))}
                            </ul>
                            <label className={field}>Damage from one hit
                                <input className={control} inputMode="numeric" value={damage} onChange={(event) => setDamage(event.target.value)} />
                            </label>
                            <button type="button" className={ink} disabled={!isOwner} onClick={() => {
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
                        </section>
                        <section className="flex flex-col gap-2 border border-[#6d5433] bg-[#fffaf0]/70 p-3">
                            <h2 className={heading}>Still placeholders</h2>
                            <ul className="placeholder-list m-0 grid list-none gap-2 p-0">
                                {SHEET_SECTIONS.filter((section) => section.state === 'pending').map((section) => (
                                    <li key={section.id} className="dossier-placeholder m-0 border border-dashed border-[#6d5433] p-2">{section.title} — not in this version.</li>
                                ))}
                            </ul>
                        </section>
                </div>
            )}
            <footer className="dossier-foot mt-4 border-t border-[#5c4328] pt-3 text-xs">Free, non-commercial, open-source fan project. Works with the community CoC7 system for Foundry VTT. Not official and not endorsed by Chaosium.</footer>
        </article>
        </div>
    );
}
