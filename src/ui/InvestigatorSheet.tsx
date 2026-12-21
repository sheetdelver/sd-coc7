import { useState, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { SystemComponentStyles } from '@sheet-delver/sdk';
import { useSDK, useSDKComponents } from '@sheet-delver/sdk/react';
import type { DialogTokens } from '@sheet-delver/sdk/react';
import { checkFields, checkOptions } from './check-options';
import type { Difficulty, InvestigatorModel, PercentileGrade } from '../rules/model';
import { canPush, gradePercentile } from '../rules/shared/checks';
import { spendLuck } from '../rules/shared/luck';
import { applySanityLoss } from '../rules/shared/sanity';
import { applyDamage } from '../rules/shared/conditions';
import { damageLine, weaponMalfunction } from '../rules/shared/weapons';
import { SHEET_SECTIONS } from '../rules/catalog';
import { netTensDice, percentileFace, usesActorPercentileRoll } from '../rules/shared/percentile-pool';
import { gradeImprovement } from '../rules/shared/development';
import { nextVital, STATUS_KEYS, VITALS } from '../rules/shared/vitals';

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
    actorId: string;
    worldRevision: number | null;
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

/** Warm paper, sepia ink, and a muted accent. Inline variables, not hex utilities. */
const dossierStyle: CSSProperties = {
    '--coc-paper': '#f4ead8',
    '--coc-card': '#fbf6ec',
    '--coc-ink': '#3a2e22',
    '--coc-muted': '#6e5b48',
    '--coc-line': '#d9cbb6',
    '--coc-accent': '#6b5344',
    background: 'var(--coc-paper)',
    color: 'var(--coc-ink)',
    borderColor: 'var(--coc-line)',
    fontFamily: 'var(--font-crimson), Georgia, Palatino, serif',
} as CSSProperties;

const cardStyle: CSSProperties = { background: 'var(--coc-card)', borderColor: 'var(--coc-line)', color: 'var(--coc-ink)' };
const mutedStyle: CSSProperties = { color: 'var(--coc-muted)' };
const buttonStyle: CSSProperties = { borderColor: 'var(--coc-accent)', color: 'var(--coc-ink)', background: 'var(--coc-card)' };
const fieldStyle: CSSProperties = { background: 'var(--coc-paper)', borderColor: 'var(--coc-line)', color: 'var(--coc-ink)' };
const headingStyle: CSSProperties = { color: 'var(--coc-muted)', fontFamily: 'var(--font-imfell), Georgia, Palatino, serif' };

/** Compatibility presentation for hosts without the configured-roll capability. */
const rollTheme: NonNullable<SystemComponentStyles['rollDialog']> = {
    overlay: 'absolute inset-0 bg-neutral-900/50',
    container: 'relative z-10 w-full max-w-md border bg-white p-6 font-serif text-neutral-900 shadow-sm',
    header: 'mb-4 flex items-center justify-between border-b border-neutral-200 pb-3',
    title: 'text-center font-serif text-2xl font-normal text-neutral-900',
    body: 'mb-6 space-y-4 text-neutral-900',
    inputGroup: 'grid grid-cols-3 items-center gap-4',
    label: 'text-xs uppercase tracking-widest text-neutral-500',
    input: 'w-full border-b border-neutral-200 bg-white py-2 font-serif text-neutral-900',
    footer: 'flex flex-col gap-3',
    rollBtn: (mode) => mode === 'normal'
        ? 'border border-neutral-900 bg-neutral-900 px-4 py-3 text-sm text-white'
        : mode === 'adv'
            ? 'border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900'
            : 'border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-600',
    closeBtn: 'text-neutral-500',
    select: 'w-full border-b border-neutral-200 bg-white py-2 font-serif text-neutral-900',
    selectArrow: 'pointer-events-none text-neutral-500',
};

// Derive instance values from the same palette as the dossier; no global CSS writes.
const rollTokens: DialogTokens = {
    colorScheme: 'light',
    surface: String(dossierStyle['--coc-paper' as keyof CSSProperties]),
    foreground: String(dossierStyle['--coc-ink' as keyof CSSProperties]),
    muted: String(dossierStyle['--coc-muted' as keyof CSSProperties]),
    border: String(dossierStyle['--coc-line' as keyof CSSProperties]),
    accent: String(dossierStyle['--coc-accent' as keyof CSSProperties]),
    accentForeground: String(dossierStyle['--coc-card' as keyof CSSProperties]),
    control: String(dossierStyle['--coc-card' as keyof CSSProperties]),
    focus: String(dossierStyle['--coc-accent' as keyof CSSProperties]),
    fontFamily: dossierStyle.fontFamily,
};

type PendingCheck = {
    type: 'characteristic' | 'skill' | 'weapon' | 'luck' | 'sanity' | 'damage' | 'improvement' | 'gain';
    key: string;
    label: string;
    score: number | null;
    experience?: number | null;
};

function VitalBlock({ label, current, maximum, path, isOwner, onUpdate, children }: { label: string; current: number | null; maximum: number | null; path: string; isOwner: boolean; onUpdate: (path: string, value: unknown) => Promise<void>; children?: ReactNode }) {
    const [text, setText] = useState(current === null ? '' : String(current));
    useEffect(() => { setText(current === null ? '' : String(current)); }, [current]);
    const commit = (proposal: number) => {
        const next = nextVital(current, maximum, proposal);
        if (next === null || !isOwner) return;
        void onUpdate(path, next);
    };
    return (
        <div className="border p-3" style={{ borderColor: 'var(--coc-line)', background: 'var(--coc-paper)' }}>
            <div className="text-xs uppercase tracking-widest" style={mutedStyle}>{label}</div>
            <div className="mt-2 flex items-center gap-2">
                <button type="button" className="border px-2 py-1 text-sm disabled:opacity-50" style={buttonStyle} disabled={!isOwner || current === null} onClick={() => commit((current ?? 0) - 1)}>-</button>
                <input className="w-full border-b py-2 text-center text-2xl" style={fieldStyle} inputMode="numeric" value={text} disabled={!isOwner} onChange={(event) => setText(event.target.value)} onBlur={() => { const parsed = Number(text); if (text.trim() !== '' && Number.isInteger(parsed)) commit(parsed); }} />
                <button type="button" className="border px-2 py-1 text-sm disabled:opacity-50" style={buttonStyle} disabled={!isOwner} onClick={() => commit((current ?? 0) + 1)}>+</button>
            </div>
            <p className="mt-1 text-xs" style={mutedStyle}>{maximum === null ? 'No maximum stored' : `Maximum ${maximum}`}</p>
            {children}
        </div>
    );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="border p-4" style={cardStyle}>
            <h2 className="text-xs uppercase tracking-widest" style={headingStyle}>{title}</h2>
            <div className="mt-4">{children}</div>
        </section>
    );
}

export function InvestigatorSheet(props: InvestigatorSheetProps) {
    return <InvestigatorSheetSession key={`${props.actorId}:${props.worldRevision}`} {...props} />;
}

function InvestigatorSheetSession({ name, portrait, isOwner, notes, model, actorId, worldRevision, onUpdate }: InvestigatorSheetProps) {
    const [tab, setTab] = useState<Tab>('investigator');
    const [target, setTarget] = useState('characteristic:str');
    const [difficulty, setDifficulty] = useState<Difficulty>('regular');
    const [rollText, setRollText] = useState('');
    const [grade, setGrade] = useState<PercentileGrade | null>(null);
    const [note, setNote] = useState<string | null>(null);
    const [sanityLoss, setSanityLoss] = useState('1');
    const [damage, setDamage] = useState('1');
    const [band, setBand] = useState<'normal' | 'long' | 'extreme'>('normal');
    const [pending, setPending] = useState<PendingCheck | null>(null);
    const { fetchWithAuth, addNotification } = useSDK();
    const { RollDialog, ConfiguredRollDialog } = useSDKComponents();
    const scope = useRef(0);
    const submitting = useRef(false);
    const opening = useRef(0);
    const [openingKey, setOpeningKey] = useState(0);
    const openCheck = (check: PendingCheck) => {
        opening.current++;
        setOpeningKey(opening.current);
        submitting.current = false;
        setPending(check);
    };
    const closeCheck = () => {
        opening.current++;
        submitting.current = false;
        setPending(null);
    };
    useEffect(() => {
        const current = ++scope.current;
        return () => { scope.current = current + 1; };
    }, [actorId, worldRevision]);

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

    const confirmCheck = async (options: { rollingMode: string; advantageMode: 'normal' | 'advantage' | 'disadvantage'; bonusDice?: number; penaltyDice?: number; manualValue?: number; difficulty?: Difficulty }) => {
        const check = pending;
        const currentScope = scope.current;
        const currentOpening = opening.current;
        const selectedDifficulty = options.difficulty ?? difficulty;
        if (!check || submitting.current) return;
        if (check.type === 'improvement' && check.score !== null && options.manualValue !== undefined) {
            const graded = gradeImprovement(check.score, options.manualValue);
            setNote(graded.ok ? (graded.improved ? `${check.label} can gain 1d10.` : `${check.label} does not improve.`) : graded.reason);
            if (!graded.ok) throw Error('Invalid development roll');
        } else if (check.type !== 'damage' && check.type !== 'gain' && check.score !== null && options.manualValue !== undefined) {
            const graded = gradePercentile(check.score, options.manualValue, selectedDifficulty, false);
            setGrade(graded);
            setNote(graded.ok ? null : graded.reason);
            if (!graded.ok) throw Error('Invalid manual percentile');
        }
        submitting.current = true;
        const percentile = check.type !== 'damage' && check.type !== 'gain';
        const net = netTensDice(options.bonusDice ?? 0, options.penaltyDice ?? 0);
        // Net zero is 1d100, or a typed constant. Core's actor roll posts that
        // evaluated roll, which is what the 3D dice setting animates.
        const componentDice = percentile && !usesActorPercentileRoll(net);
        try {
            const response = await fetchWithAuth(componentDice ? '/api/modules/coc7/checks/roll' : `/api/actors/${actorId}/roll`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...(worldRevision === null ? {} : { 'X-SheetDelver-Context-Revision': String(worldRevision) }) },
                body: JSON.stringify(componentDice ? {
                    actorId,
                    type: check.type,
                    key: check.key,
                    difficulty: selectedDifficulty,
                    bonus: options.bonusDice ?? 0,
                    penalty: options.penaltyDice ?? 0,
                    rollMode: options.rollingMode,
                    ...(options.manualValue === undefined ? {} : { manual: options.manualValue }),
                } : {
                    type: check.type,
                    key: check.key,
                    options: {
                        rollMode: options.rollingMode,
                        advantageMode: options.advantageMode,
                        difficulty: selectedDifficulty,
                        ...(options.bonusDice === undefined ? {} : { bonusDice: options.bonusDice, penaltyDice: options.penaltyDice ?? 0 }),
                        ...(options.manualValue === undefined ? {} : { manualValue: options.manualValue }),
                        speaker: { actor: actorId, alias: name },
                    },
                }),
            });
            const data = await response.json() as { ok?: boolean; success?: boolean; error?: string; total?: unknown; result?: { total?: unknown }; flavor?: string; label?: string };
            if (scope.current !== currentScope || opening.current !== currentOpening) return;
            if (!response.ok || data.success === false || data.ok === false) {
                throw Error('Roll request failed');
            }
            closeCheck();
            setDifficulty(selectedDifficulty);
            const total = typeof data.total === 'number' ? data.total : typeof data.result?.total === 'number' ? data.result.total : null;
            if (total === null) return;
            if (check.type === 'gain') {
                const next = (check.experience ?? 0) + total;
                if (isOwner) {
                    await onUpdate(`items.${check.key}.system.adjustments.experience`, next);
                    await onUpdate(`items.${check.key}.system.flags.developement`, false);
                }
                setNote(`${check.label} gains ${total}.`);
                addNotification(`${check.label} gains ${total}.`, 'success');
                return;
            }
            if (check.type === 'improvement' && check.score !== null) {
                const face = options.manualValue === undefined ? percentileFace(total) : total;
                const graded = gradeImprovement(check.score, face);
                setNote(graded.ok ? (graded.improved ? `${check.label} can gain 1d10.` : `${check.label} does not improve.`) : graded.reason);
                addNotification(graded.ok && graded.improved ? `${check.label} can gain 1d10.` : `${check.label} does not improve.`, graded.ok && graded.improved ? 'success' : 'warning');
                return;
            }
            if (check.type === 'damage' || check.score === null) {
                setNote(`${check.label}: ${total}`);
                addNotification(`${check.label}: ${total}`, 'success');
                return;
            }
            const face = options.manualValue === undefined ? percentileFace(total) : total;
            const graded = gradePercentile(check.score, face, selectedDifficulty, false);
            setGrade(graded);
            setNote(graded.ok ? null : graded.reason);
            addNotification(graded.ok ? `${check.label}: ${face}, ${graded.degree}` : graded.reason, graded.ok && graded.success ? 'success' : 'warning');
        } catch (error) {
            if (scope.current !== currentScope || opening.current !== currentOpening) return;
            addNotification('Could not complete the roll.', 'error');
            throw error;
        } finally {
            if (opening.current === currentOpening) submitting.current = false;
        }
    };

    return (
        <>
        <article className="mx-auto max-w-5xl border px-4 py-6" style={dossierStyle}>
            <header className="flex items-end gap-4 border-b pb-4" style={{ borderColor: 'var(--coc-line)' }}>
                <div className="h-20 w-16 shrink-0 overflow-hidden border" style={cardStyle}>
                    <img className="h-full w-full object-cover" src={portrait} alt="" width={64} height={80} />
                </div>
                <div className="min-w-0">
                    <h1 className="truncate text-3xl font-normal leading-none" style={{ fontFamily: 'var(--font-imfell), Georgia, Palatino, serif' }}>{name}</h1>
                    <p className="mt-2 text-sm" style={mutedStyle}>{model?.occupation ?? 'Occupation unset'} · Age {model?.age ?? '—'}{model?.pronouns ? ` · ${model.pronouns}` : ''}</p>
                </div>
            </header>
            <nav className="mt-4 flex gap-2 overflow-x-auto border-b text-sm" style={{ borderColor: 'var(--coc-line)' }} aria-label="Sheet sections">
                {TABS.map(([id, label]) => (
                    <button key={id} type="button" className={tab === id ? 'shrink-0 border-b-2 px-3 py-2' : 'shrink-0 border-b-2 border-transparent px-3 py-2'} style={tab === id ? { borderColor: 'var(--coc-accent)', color: 'var(--coc-ink)', background: 'var(--coc-card)' } : mutedStyle} onClick={() => setTab(id)}>{label}</button>
                ))}
            </nav>
            <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Difficulty">
                {DIFFICULTIES.map((entry) => (
                    <button key={entry} type="button" className="border px-2 py-1 text-xs uppercase tracking-widest" style={difficulty === entry ? buttonStyle : { borderColor: 'var(--coc-line)', color: 'var(--coc-muted)', background: 'var(--coc-card)' }} onClick={() => setDifficulty(entry)}>{entry}</button>
                ))}
                <span className="text-xs" style={mutedStyle}>{ConfiguredRollDialog ? 'Default for the next check. You can change it in the roll dialog.' : 'Used by the next check.'}</span>
            </div>
            {grade ? <p className="mt-4 text-sm">{grade.ok ? `${grade.pushed ? 'Pushed ' : ''}${grade.degree}, ${grade.success ? 'success' : 'no success'} (${grade.roll})` : grade.reason}</p> : null}
            {!model ? <p className="mt-6" style={mutedStyle}>The rules model is not on this actor yet.</p> : (
                <div className="mt-6">
                    {tab === 'investigator' && (
                        <div className="space-y-6">
                            <Panel title="Characteristics">
                                <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                                    {model.characteristics.map((row) => (
                                        <li key={row.key} className="border p-3 text-center" style={{ borderColor: 'var(--coc-line)', background: 'var(--coc-paper)' }}>
                                            <div className="text-xs uppercase tracking-widest" style={mutedStyle}>{row.abbr}</div>
                                            <div className="mt-2 text-2xl leading-none">{showNumber(row.value)}</div>
                                            <div className="mt-1 text-xs" style={mutedStyle}>{row.value === null ? 'Missing' : `${row.half} / ${row.fifth}`}</div>
                                            <button type="button" className="mt-2 border px-2 py-1 text-xs uppercase tracking-widest disabled:opacity-50" style={buttonStyle} onClick={() => openCheck({ type: 'characteristic', key: row.key, label: row.label, score: row.value })} disabled={row.value === null}>Check</button>
                                        </li>
                                    ))}
                                </ul>
                            </Panel>
                            <Panel title="Vitals">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    {VITALS.map((vital) => {
                                        const current = vital.id === 'hp' ? model.resources.hp.value.value
                                            : vital.id === 'mp' ? model.resources.mp.value.value
                                                : vital.id === 'luck' ? model.resources.luck.value
                                                    : model.resources.san.value.value;
                                        const maximum = vital.id === 'hp' ? model.resources.hp.max.value
                                            : vital.id === 'mp' ? model.resources.mp.max.value
                                                : vital.id === 'luck' ? null
                                                    : model.resources.san.max.value;
                                        return (
                                            <VitalBlock key={vital.id} label={vital.label} current={current} maximum={maximum} path={vital.path} isOwner={isOwner} onUpdate={onUpdate}>
                                                <div className="mt-2 h-2 w-full" style={{ background: 'var(--coc-line)' }} aria-hidden="true"><span className="block h-full" style={{ width: maximum === null ? (current === null ? '0%' : '100%') : trackWidth(current, maximum), background: 'var(--coc-accent)' }} /></div>
                                                {vital.id === 'luck' || vital.id === 'san' ? <button type="button" className="mt-2 border px-2 py-1 text-xs uppercase tracking-widest disabled:opacity-50" style={buttonStyle} disabled={current === null} onClick={() => openCheck({ type: vital.id === 'luck' ? 'luck' : 'sanity', key: vital.id === 'luck' ? 'lck' : 'san', label: vital.label, score: current })}>Check</button> : null}
                                            </VitalBlock>
                                        );
                                    })}
                                </div>
                                <h3 className="mt-4 text-xs uppercase tracking-widest" style={headingStyle}>Status</h3>
                                <p className="mt-2 text-sm">{model.conditions.filter((condition) => condition.value && STATUS_KEYS.includes(condition.key as typeof STATUS_KEYS[number])).map((condition) => condition.label).join(' · ') || 'No status flags.'}</p>
                                {model.resources.hp.max.note ? <p className="mt-3 text-xs" style={mutedStyle}>{model.resources.hp.max.note}</p> : null}
                                <p className="mt-3 text-sm">Mythos {model.mythos.skill}{model.mythos.hardened ? ' · hardened' : ''}{model.mythos.experienced ? ' · insanity experienced' : ''}</p>
                                {model.sanityEvents.length === 0 ? null : (
                                    <ul className="mt-2 space-y-1 text-sm">
                                        {model.sanityEvents.map((event, index) => (
                                            <li key={`${event.label ?? 'event'}:${index}`}>{event.label ?? 'Recorded loss'}{event.loss === null ? '' : ` ${event.loss}`}{event.immunity ? ' · immunity' : ''}</li>
                                        ))}
                                    </ul>
                                )}
                            </Panel>
                            <Panel title="Derived">
                                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    {([
                                        ['Move', showNumber(model.resources.movement.value)],
                                        ['Damage bonus', model.resources.damageBonus.formula ?? '—'],
                                        ['Build', showNumber(model.resources.build.value)],
                                    ] as const).map(([label, value]) => (
                                        <li key={label} className="border p-3 text-center" style={{ borderColor: 'var(--coc-line)', background: 'var(--coc-paper)' }}>
                                            <div className="text-xs uppercase tracking-widest" style={mutedStyle}>{label}</div>
                                            <div className="mt-2 text-2xl leading-none">{value}</div>
                                        </li>
                                    ))}
                                </ul>
                            </Panel>
                        </div>
                    )}
                    {tab === 'skills' && (
                        <Panel title="Skills">
                            {model.skills.length === 0 ? <p style={mutedStyle}>No skill items on this actor.</p> : (
                                <ul>
                                    {model.skills.map((skill) => (
                                        <li key={skill.id} className="flex items-baseline justify-between gap-3 border-b py-2" style={{ borderColor: 'var(--coc-line)' }}>
                                            <span className="min-w-0 flex-1">{skill.name}</span>
                                            <span className="shrink-0 text-right text-sm" style={mutedStyle}>{showNumber(skill.total)} {skill.total === null ? '' : `${skill.half} / ${skill.fifth}`}{skill.experience ? ` · experience ${skill.experience}` : ''}</span>
                                            {skill.canImprove ? <button type="button" className="shrink-0 border px-2 py-1 text-xs uppercase tracking-widest disabled:opacity-50" style={buttonStyle} disabled={!isOwner} onClick={() => void onUpdate(`items.${skill.id}.system.flags.developement`, !skill.improvement)}>{skill.improvement ? 'Marked' : 'Mark'}</button> : null}
                                            {skill.improvement && skill.total !== null ? <button type="button" className="shrink-0 border px-2 py-1 text-xs uppercase tracking-widest" style={buttonStyle} onClick={() => openCheck({ type: 'improvement', key: skill.id, label: skill.name, score: skill.total, experience: skill.experience })}>Improve</button> : null}
                                            {skill.improvement && skill.total !== null ? <button type="button" className="shrink-0 border px-2 py-1 text-xs uppercase tracking-widest disabled:opacity-50" style={buttonStyle} disabled={!isOwner} onClick={() => openCheck({ type: 'gain', key: skill.id, label: skill.name, score: skill.total, experience: skill.experience })}>Gain</button> : null}
                                            <button type="button" className="shrink-0 border px-2 py-1 text-xs uppercase tracking-widest disabled:opacity-50" style={buttonStyle} onClick={() => openCheck({ type: 'skill', key: skill.id, label: skill.name, score: skill.total })} disabled={skill.total === null}>Check</button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Panel>
                    )}
                    {tab === 'combat' && (
                        <div className="space-y-6">
                            <Panel title="Weapons">
                            {model.weapons.length === 0 ? <p style={mutedStyle}>No weapons on this actor.</p> : (
                                <ul>
                                    {model.weapons.map((weapon) => (
                                        <li key={weapon.id} className="grid grid-cols-1 gap-1 border-b py-3 sm:grid-cols-2" style={{ borderColor: 'var(--coc-line)' }}>
                                            <span>{weapon.name}{weapon.skillName ? <span style={mutedStyle}> · {weapon.skillName} {showNumber(weapon.skillTotal)}</span> : null}</span>
                                            <span className="text-sm" style={mutedStyle}>Damage {weapon.damage.normal ?? '—'} · Range {weapon.range.normal ?? '—'} / {weapon.range.long ?? '—'} / {weapon.range.extreme ?? '—'} · Attacks {weapon.attacks ?? '—'} · Ammo {weapon.ammo ?? '—'} · Bullets {weapon.bullets ?? '—'} · Malfunction {weapon.malfunction ?? '—'}</span>
                                            <span className="flex gap-2">
                                                <button type="button" className="border px-2 py-1 text-xs uppercase tracking-widest disabled:opacity-50" style={buttonStyle} disabled={weapon.skillTotal === null} onClick={() => openCheck({ type: 'weapon', key: weapon.id, label: weapon.skillName ?? weapon.name, score: weapon.skillTotal })}>Check</button>
                                                <button type="button" className="border px-2 py-1 text-xs uppercase tracking-widest" style={buttonStyle} onClick={() => openCheck({ type: 'damage', key: weapon.id, label: `${weapon.name} damage`, score: null })}>Damage</button>
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            </Panel>
                            <Panel title="Conditions">
                            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {model.conditions.map((condition) => (
                                    <li key={condition.key} className="border p-2" style={{ borderColor: 'var(--coc-line)', background: 'var(--coc-paper)' }}>
                                        <label className="flex items-center gap-2 text-sm">
                                            <input className="h-4 w-4" type="checkbox" checked={condition.value} disabled={!isOwner} onChange={(event) => void onUpdate(`system.conditions.${condition.key}.value`, event.target.checked)} />
                                            {condition.label}{condition.detail ? ` (${condition.detail})` : ''}
                                        </label>
                                    </li>
                                ))}
                            </ul>
                            </Panel>
                            <Panel title="Grade a roll">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <label className="flex flex-col gap-1 text-xs uppercase tracking-widest" style={mutedStyle}>Score
                                    <select className="w-full border-b py-2 text-sm" style={fieldStyle} value={target} onChange={(event) => setTarget(event.target.value)}>
                                        {model.characteristics.map((row) => <option key={row.key} value={`characteristic:${row.key}`}>{row.label}</option>)}
                                        {model.skills.map((skill) => <option key={skill.id} value={`skill:${skill.id}`}>{skill.name}</option>)}
                                        <option value="sanity">Sanity</option>
                                        {model.weapons.map((weapon) => <option key={weapon.id} value={`weapon:${weapon.id}`}>{weapon.name}</option>)}
                                    </select>
                                </label>
                                <label className="flex flex-col gap-1 text-xs uppercase tracking-widest" style={mutedStyle}>Difficulty
                                    <select className="w-full border-b py-2 text-sm" style={fieldStyle} value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty)}>
                                        {DIFFICULTIES.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
                                    </select>
                                </label>
                                <label className="flex flex-col gap-1 text-xs uppercase tracking-widest" style={mutedStyle}>d100
                                    <input className="w-full border-b py-2 text-sm" style={fieldStyle} inputMode="numeric" value={rollText} onChange={(event) => setRollText(event.target.value)} />
                                </label>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-3 text-sm">
                                <button type="button" className="border px-2 py-1 text-xs uppercase tracking-widest" style={buttonStyle} onClick={() => gradeRoll(false)}>Grade</button>
                                <button type="button" className="border px-2 py-1 text-xs uppercase tracking-widest disabled:opacity-50" style={buttonStyle} onClick={() => gradeRoll(true)} disabled={!grade || !canPush(grade, scoreFor(target).pushable)}>Grade as push</button>
                                <button type="button" className="border px-2 py-1 text-xs uppercase tracking-widest" style={buttonStyle} onClick={() => {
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
                            {note ? <p className="mt-3 text-sm" style={mutedStyle}>{note}</p> : null}
                            {selectedWeapon ? (
                                <div className="mt-4 space-y-2 border-t pt-4 text-sm" style={{ borderColor: 'var(--coc-line)', ...mutedStyle }}>
                                    <label className="flex flex-col gap-1 text-xs uppercase tracking-widest" style={mutedStyle}>Range
                                        <select className="w-full border-b py-2 text-sm" style={fieldStyle} value={band} onChange={(event) => setBand(event.target.value as 'normal' | 'long' | 'extreme')}>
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
                            </Panel>
                            <Panel title="Harm">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <label className="flex flex-col gap-1 text-xs uppercase tracking-widest" style={mutedStyle}>Sanity loss
                                    <input className="w-full border-b py-2 text-sm" style={fieldStyle} inputMode="numeric" value={sanityLoss} onChange={(event) => setSanityLoss(event.target.value)} />
                                </label>
                                <div className="flex items-end gap-3">
                                    <button type="button" className="border px-2 py-1 text-xs uppercase tracking-widest disabled:opacity-50" style={buttonStyle} disabled={!isOwner} onClick={() => {
                                        const result = applySanityLoss(model.resources.san.value.value, model.resources.san.dailyLoss.value, model.resources.san.dailyLimit.value, Number(sanityLoss));
                                        if (!result.ok) {
                                            setNote(result.reason);
                                            return;
                                        }
                                        void onUpdate('system.attribs.san.value', result.san);
                                        void onUpdate('system.attribs.san.dailyLoss', result.dailyLoss);
                                        setNote(result.capped ? `Loss capped at ${result.applied}.` : `Applied ${result.applied}.`);
                                    }}>Apply</button>
                                    <span className="text-xs" style={mutedStyle}>Today {showNumber(model.resources.san.dailyLoss.value)} of {showNumber(model.resources.san.dailyLimit.value)}</span>
                                </div>
                                <label className="flex flex-col gap-1 text-xs uppercase tracking-widest" style={mutedStyle}>Damage from one hit
                                    <input className="w-full border-b py-2 text-sm" style={fieldStyle} inputMode="numeric" value={damage} onChange={(event) => setDamage(event.target.value)} />
                                </label>
                                <div className="flex items-end">
                                    <button type="button" className="border px-2 py-1 text-xs uppercase tracking-widest disabled:opacity-50" style={buttonStyle} disabled={!isOwner} onClick={() => {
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
                            </Panel>
                        </div>
                    )}
                    {tab === 'gear' && (
                        <div className="space-y-6">
                            <Panel title="Money">
                                <p className="text-sm">Cash {model.money.cash ?? '—'} · Assets {model.money.assets ?? '—'} · Spending {model.money.spendingLevel ?? '—'}</p>
                                {model.credit.length === 0 ? <p className="mt-2 text-sm" style={mutedStyle}>No credit-rating rows are stored.</p> : (
                                    <ul className="mt-3 space-y-1 text-sm">
                                        {model.credit.map((band, index) => (
                                            <li key={`${band.name ?? 'band'}:${index}`}>{band.name ?? 'Band'} {band.min ?? '—'}–{band.max ?? '—'}</li>
                                        ))}
                                    </ul>
                                )}
                            </Panel>
                            <Panel title="Carried">
                                {model.possessions.length === 0 ? <p style={mutedStyle}>No armor, gear, spells, talents, or statuses are stored. Weapons stay on Combat.</p> : (
                                    <ul>
                                        {model.possessions.map((item) => (
                                            <li key={item.id} className="flex items-baseline justify-between gap-3 border-b py-2" style={{ borderColor: 'var(--coc-line)' }}>
                                                <span className="min-w-0 flex-1">{item.name}</span>
                                                <span className="shrink-0 text-xs uppercase tracking-widest" style={mutedStyle}>{item.kind}{item.detail ? ` · ${item.detail}` : ''}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </Panel>
                        </div>
                    )}
                    {tab === 'story' && (
                        <div className="space-y-6">
                            {notes.length === 0 ? <Panel title="Backstory"><p style={mutedStyle}>No backstory is stored on this actor.</p></Panel> : notes.map((entry) => (
                                <section key={`${entry.label}:${entry.text.slice(0, 24)}`} className="border p-4" style={cardStyle}>
                                    <h2 className="text-xs uppercase tracking-widest" style={headingStyle}>{entry.label}</h2>
                                    <p className="mt-2 whitespace-pre-wrap leading-relaxed">{entry.text}</p>
                                </section>
                            ))}
                            <ul className="space-y-1 text-sm" style={mutedStyle}>
                                {SHEET_SECTIONS.filter((section) => section.state === 'pending').map((section) => (
                                    <li key={section.id}>{section.title} is not in this version.</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
            <footer className="mt-6 border-t pt-3 text-xs" style={{ borderColor: 'var(--coc-line)', ...mutedStyle }}>Free, non-commercial, open-source fan project. Works with the community CoC7 system for Foundry VTT. Not official and not endorsed by Chaosium.</footer>
        </article>
        {ConfiguredRollDialog ? <ConfiguredRollDialog
            key={`${actorId}:${worldRevision}:${openingKey}`}
            isOpen={pending !== null} title={pending?.label ?? 'Check'}
            description={pending?.score == null ? undefined : `Score: ${pending.score}`}
            fields={checkFields(difficulty, pending?.type === 'damage' ? 'damage' : pending?.type === 'improvement' || pending?.type === 'gain' ? 'improvement' : 'percentile')}
            manual={pending?.type === 'damage' ? { kind: 'disabled' } : pending?.type === 'gain' ? { kind: 'total', min: 1, max: 10, integer: true, label: 'Gain' } : { kind: 'total', min: 1, max: 100, integer: true, label: 'Percentile result' }}
            tokens={rollTokens}
            onConfirm={input => confirmCheck(checkOptions(input, difficulty, pending?.type === 'damage' ? 'damage' : pending?.type === 'improvement' || pending?.type === 'gain' ? 'improvement' : 'percentile'))}
            onClose={closeCheck}
        /> : <RollDialog
            isOpen={pending !== null}
            title={pending ? `${pending.label} · ${difficulty}` : 'Check'}
            type="ability"
            actor={undefined}
            defaults={{ advantageMode: 'normal', abilityBonus: 0, showItemBonus: false }}
            theme={rollTheme}
            onConfirm={(options: { rollingMode: string; advantageMode: 'normal' | 'advantage' | 'disadvantage'; manualValue?: number }) => {
                // Published older hosts do not await callbacks; notification above owns failure.
                return confirmCheck(options).catch(() => {});
            }}
            onClose={closeCheck}
        />}
        </>
    );
}
