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

    return (
        <article className="dossier">
            <header className="dossier-banner">
                <p className="dossier-kicker">Pre-release investigator dossier</p>
                <h1>{name}</h1>
                <p className="dossier-access">{isOwner ? 'Owner' : 'Observer'}</p>
            </header>
            {!model ? <p className="dossier-placeholder">The rules model is not on this actor yet.</p> : (
                <div className="dossier-layout">
                    <aside className="dossier-side">
                        <img className="dossier-portrait" src={portrait} alt="" />
                        <h2>Characteristics</h2>
                        <ul className="stat-grid">
                            {model.characteristics.map((row) => (
                                <li key={row.key}>
                                    <span>{row.abbr}</span>
                                    <strong>{showNumber(row.value)}</strong>
                                    <small>{row.value === null ? 'Missing' : `${row.half} / ${row.fifth}`}</small>
                                    <button type="button" onClick={() => void onRoll('characteristic', row.key)} disabled={row.value === null}>Check</button>
                                </li>
                            ))}
                        </ul>
                        <h2>Resources</h2>
                        <dl className="resource-list">
                            <div><dt>Hit points</dt><dd>{showNumber(model.resources.hp.value.value)} / {showNumber(model.resources.hp.max.value)}</dd></div>
                            <div><dt>Magic points</dt><dd>{showNumber(model.resources.mp.value.value)} / {showNumber(model.resources.mp.max.value)}</dd></div>
                            <div><dt>Luck</dt><dd>{showNumber(model.resources.luck.value)}</dd></div>
                            <div><dt>Sanity</dt><dd>{showNumber(model.resources.san.value.value)} / {showNumber(model.resources.san.max.value)}</dd></div>
                            <div><dt>Movement</dt><dd>{showNumber(model.resources.movement.value)}</dd></div>
                            <div><dt>Damage bonus</dt><dd>{model.resources.damageBonus.formula ?? '—'}</dd></div>
                            <div><dt>Build</dt><dd>{showNumber(model.resources.build.value)}</dd></div>
                        </dl>
                        {model.resources.hp.max.note ? <p className="dossier-note">{model.resources.hp.max.note}</p> : null}
                    </aside>
                    <div className="dossier-main">
                        <section>
                            <h2>Skills</h2>
                            {model.skills.length === 0 ? <p className="dossier-placeholder">No skill items on this actor.</p> : (
                                <ul className="skill-list">
                                    {model.skills.map((skill) => (
                                        <li key={skill.id}>
                                            <span>{skill.name}</span>
                                            <strong>{showNumber(skill.total)}</strong>
                                            <small>{skill.total === null ? 'Missing' : `${skill.half} / ${skill.fifth}`}</small>
                                            <button type="button" onClick={() => void onRoll('skill', skill.id)} disabled={skill.total === null}>Check</button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                        <section className="grade-panel">
                            <h2>Grade a percentile</h2>
                            <label>Score
                                <select value={target} onChange={(event) => setTarget(event.target.value)}>
                                    {model.characteristics.map((row) => <option key={row.key} value={`characteristic:${row.key}`}>{row.label}</option>)}
                                    {model.skills.map((skill) => <option key={skill.id} value={`skill:${skill.id}`}>{skill.name}</option>)}
                                    <option value="sanity">Sanity</option>
                                    {model.weapons.map((weapon) => <option key={weapon.id} value={`weapon:${weapon.id}`}>{weapon.name}</option>)}
                                </select>
                            </label>
                            <label>Difficulty
                                <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty)}>
                                    {DIFFICULTIES.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
                                </select>
                            </label>
                            <label>d100
                                <input inputMode="numeric" value={rollText} onChange={(event) => setRollText(event.target.value)} />
                            </label>
                            <button type="button" onClick={() => gradeRoll(false)}>Grade</button>
                            <button type="button" onClick={() => gradeRoll(true)} disabled={!grade || !canPush(grade, scoreFor(target).pushable)}>Grade as push</button>
                            <button type="button" onClick={() => {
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
                            {grade ? <p className="grade-result">{grade.ok ? `${grade.pushed ? 'Pushed ' : ''}${grade.degree}, ${grade.success ? 'success' : 'no success'}` : grade.reason}</p> : null}
                            {note ? <p className="dossier-note">{note}</p> : null}
                            {selectedWeapon ? (
                                <div>
                                    <p>Malfunction {selectedWeapon.malfunction ?? '—'}; ammunition {selectedWeapon.ammo ?? '—'}</p>
                                    <label>Range
                                        <select value={band} onChange={(event) => setBand(event.target.value as 'normal' | 'long' | 'extreme')}>
                                            <option value="normal">normal</option>
                                            <option value="long">long</option>
                                            <option value="extreme">extreme</option>
                                        </select>
                                    </label>
                                    <p>Damage {damageLine(selectedWeapon.damage[band], selectedWeapon.damageBonus, model.resources.damageBonus.formula) ?? '—'}</p>
                                    {selectedWeapon.halfBonusNote ? <p className="dossier-placeholder">{selectedWeapon.halfBonusNote}</p> : null}
                                    {grade?.ok ? <p>{weaponMalfunction(grade.roll, selectedWeapon.malfunction) ? 'The weapon malfunctions on this roll.' : 'No malfunction on this roll.'}</p> : null}
                                </div>
                            ) : null}
                        </section>
                        <section>
                            <h2>Sanity loss</h2>
                            <p>Today {showNumber(model.resources.san.dailyLoss.value)} of limit {showNumber(model.resources.san.dailyLimit.value)}. A limit of zero means no cap is stored.</p>
                            <label>Loss
                                <input inputMode="numeric" value={sanityLoss} onChange={(event) => setSanityLoss(event.target.value)} />
                            </label>
                            <button type="button" disabled={!isOwner} onClick={() => {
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
                        <section>
                            <h2>Conditions</h2>
                            <ul className="condition-list">
                                {model.conditions.map((condition) => (
                                    <li key={condition.key}>
                                        <label>
                                            <input type="checkbox" checked={condition.value} disabled={!isOwner} onChange={(event) => void onUpdate(`system.conditions.${condition.key}.value`, event.target.checked)} />
                                            {condition.label}{condition.detail ? ` (${condition.detail})` : ''}
                                        </label>
                                    </li>
                                ))}
                            </ul>
                            <label>Damage from one hit
                                <input inputMode="numeric" value={damage} onChange={(event) => setDamage(event.target.value)} />
                            </label>
                            <button type="button" disabled={!isOwner} onClick={() => {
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
                        <section>
                            <h2>Still placeholders</h2>
                            <ul className="placeholder-list">
                                {SHEET_SECTIONS.filter((section) => section.state === 'pending').map((section) => (
                                    <li key={section.id} className="dossier-placeholder">{section.title} — not in this version.</li>
                                ))}
                            </ul>
                        </section>
                    </div>
                </div>
            )}
            <footer className="dossier-foot">Free, non-commercial, open-source fan project. Works with the community CoC7 system for Foundry VTT. Not official and not endorsed by Chaosium.</footer>
        </article>
    );
}
