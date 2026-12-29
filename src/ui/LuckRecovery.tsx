import { useEffect, useRef, useState } from 'react';
import { useSDK, useSDKComponents, type ConfiguredRollInput, type DialogTokens } from '@sheet-delver/sdk/react';
import type { RecoveryView } from '../rules/shared/luck-recovery';

const button = 'min-h-11 border px-4 py-2 text-base disabled:opacity-50';
const style = { background: 'var(--coc-card)', color: 'var(--coc-ink)', borderColor: 'var(--coc-line)' };

export function useLuckRecovery(actorId: string | undefined, worldRevision: number | null, enabled: boolean, active: boolean, management = false, page = 1) {
    const { fetchWithAuth, documents, currentUser, worldId } = useSDK();
    const [view, setView] = useState<RecoveryView | null>(null);
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    const [rolling, setRolling] = useState<'check' | 'recover' | null>(null);
    const [confirm, setConfirm] = useState<'open' | 'close' | null>(null);
    const generation = useRef(0);
    const sequence = useRef(0);
    const mutating = useRef(false);
    const post = async (body: Record<string, unknown>, signal?: AbortSignal) => {
        const response = await fetchWithAuth(management ? '/api/modules/coc7/luck/keeper' : '/api/modules/coc7/luck/recovery', {
            method: 'POST', signal, headers: { 'Content-Type': 'application/json', ...(worldRevision === null ? {} : { 'X-SheetDelver-Context-Revision': String(worldRevision) }) },
            body: JSON.stringify({ ...body, ...(actorId ? { actorId } : {}), ...(management ? { page, contextRevision: view?.contextRevision } : {}) }),
        });
        if (!response.ok) throw Error('Recovery could not be completed. The latest saved progress will be loaded.');
        return await response.json() as RecoveryView & { chatWarning?: boolean };
    };
    useEffect(() => {
        const scope = ++generation.current;
        const controller = new AbortController();
        setView(null); setMessage(''); setBusy(false); setRolling(null); setConfirm(null);
        if (!enabled) return () => { generation.current++; sequence.current++; controller.abort(); };
        const refresh = async () => {
            if (mutating.current || document.visibilityState === 'hidden') return;
            const request = ++sequence.current;
            try {
                const data = await post({ action: 'status' }, controller.signal);
                if (generation.current === scope && sequence.current === request) setView(data);
            } catch { if (!controller.signal.aborted && generation.current === scope && sequence.current === request) { setView(null); setMessage('Luck recovery is unavailable.'); } }
        };
        void refresh();
        // One sheet-level observer discovers Keeper round changes even while the tab is hidden.
        // This is module-owned progress, never a world-lifecycle monitor.
        const timer = window.setInterval(() => void refresh(), 15000);
        const focus = () => void refresh();
        window.addEventListener('focus', focus);
        document.addEventListener('visibilitychange', focus);
        return () => { generation.current++; sequence.current++; controller.abort(); window.clearInterval(timer); window.removeEventListener('focus', focus); document.removeEventListener('visibilitychange', focus); };
    }, [actorId, worldRevision, worldId, currentUser?.id, currentUser?.role, enabled, management, page]);
    useEffect(() => {
        if (!view || view.reason || !view.round?.open) setRolling(null);
    }, [view]);
    useEffect(() => { if (!active) { setRolling(null); setConfirm(null); } }, [active]);
    useEffect(() => { setConfirm(null); }, [view?.round?.revision, view?.contextRevision, view?.attempt?.id]);
    const act = async (action: string, input?: ConfiguredRollInput) => {
        if (mutating.current || !view) return;
        if (input?.rollingMode === 'blindroll') throw Error('Choose public, private GM, or self visibility. Luck recovery cannot use blind rolls.');
        const scope = generation.current;
        mutating.current = true; sequence.current++; setBusy(true); setMessage('');
        try {
            const data = await post({ action, roundRevision: view.round?.revision ?? null, attemptId: view.attempt?.id ?? null,
                ...(input ? { rollMode: input.rollingMode, ...(input.kind === 'manual' ? { manual: input.total } : {}) } : {}) });
            if (generation.current !== scope) return;
            setView(data); setRolling(null); setConfirm(null);
            if (data.chatWarning) setMessage('Recovery saved, but its chat card could not be posted.');
            if (action === 'recover' && actorId) {
                try { await documents.refresh('Actor', actorId); }
                catch { if (generation.current === scope) setMessage('Recovery saved. Reopen the sheet to refresh Luck.'); }
            }
        } catch {
            if (generation.current !== scope) return;
            setRolling(null); setConfirm(null);
            setMessage('The request was interrupted. Saved progress has been retained.');
            try { const data = await post({ action: 'status' }); if (generation.current === scope) setView(data); }
            catch { if (generation.current === scope) { setView(null); setMessage('Luck recovery is unavailable. Reopen this tab to reconnect.'); } }
        } finally { mutating.current = false; if (generation.current === scope) setBusy(false); }
    };
    return { view, message, busy, rolling, confirm, setRolling, setConfirm, act };
}

export function LuckRecovery({ state, tokens }: { state: ReturnType<typeof useLuckRecovery>; tokens: DialogTokens }) {
    const { ConfiguredRollDialog } = useSDKComponents();
    const { view, message, busy, rolling, setRolling, act } = state;
    const attempt = view?.attempt;
    const interrupted = attempt && ['checking','recovering','applying'].includes(attempt.phase);
    return <section className="space-y-4 border p-4" style={style} aria-label="Luck recovery" aria-busy={busy}>
        <h2 className="text-xl">Luck recovery</h2>
        {message && <p role="status">{message}</p>}
        {!view ? <p>{message ? 'Saved recovery steps will not be replayed.' : 'Loading recovery…'}</p> : <>
            {view.reason ? <p>{view.reason}</p> : !view.round?.open ? <p>The Keeper has not opened Luck recovery for this session.</p> : <>
                {!attempt && <><p>Roll above your current Luck to qualify, then recover 1d10 Luck (maximum 99).</p><button className={button} style={style} disabled={busy || !ConfiguredRollDialog} onClick={() => setRolling('check')}>Roll recovery check</button></>}
                {attempt?.phase === 'ready' && <><p>Check {attempt.check} exceeds Luck {attempt.startingLuck}. Recover 1d10 Luck.</p><button className={button} style={style} disabled={busy || !ConfiguredRollDialog} onClick={() => setRolling('recover')}>Roll recovery amount</button></>}
                {attempt?.phase === 'complete' && <p>Recovery complete. {attempt.gain !== undefined ? `Recovered ${(attempt.after ?? 0) - (attempt.before ?? 0)} Luck · ${attempt.after} / 99.` : `Check ${attempt.check}: no Luck recovered.`}</p>}
                {interrupted && <p>This attempt needs the Keeper’s review before it can continue. No roll or Luck gain will be repeated automatically.</p>}
            </>}

        </>}
        {ConfiguredRollDialog && <ConfiguredRollDialog key={`${rolling}:${attempt?.id ?? 'new'}`} isOpen={rolling !== null}
            title={rolling === 'recover' ? 'Recover Luck · 1d10' : 'Luck recovery check · 1d100'}
            description={rolling === 'recover' ? 'Add the result to Luck, capped at 99.' : 'A result above current Luck qualifies for recovery.'}
            fields={[]} manual={{ kind: 'total', min: 1, max: rolling === 'recover' ? 10 : 100, integer: true, label: 'Physical dice result' }}
            tokens={tokens} onClose={() => setRolling(null)} onConfirm={input => act(rolling ?? 'check', input)} />}

    </section>;
}
