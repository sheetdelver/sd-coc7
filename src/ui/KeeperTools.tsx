import { useId, useState } from 'react';
import { useSDK, useSDKComponents } from '@sheet-delver/sdk/react';
import { useLuckRecovery } from './LuckRecovery';

const button = 'sd-ui-panel-raised min-h-11 rounded border px-4 py-2 disabled:opacity-50';

/** World controls belong on the dashboard, independently of any investigator. */
export default function KeeperTools() {
    const { currentUser, isConnected, worldId } = useSDK();
    const { PageHeader } = useSDKComponents();
    const keeper = currentUser?.isGM === true;
    return <>
        <PageHeader context="GM tools" heading={{ title: 'Keeper tools', subtitle: 'Call of Cthulhu 7th Edition' }} />
        <main className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6">
            {!keeper ? <p className="sd-ui-panel rounded p-4">Keeper access is required.</p>
                : !isConnected || !worldId ? <p className="sd-ui-panel rounded p-4">Connect to a world to manage recovery.</p>
                    : <RecoveryControls key={`${worldId}:${currentUser?.id}`} />}
        </main>
    </>;
}

function RecoveryControls() {
    const { ConfirmationModal } = useSDKComponents();
    const investigatorSelectId = useId();
    const [actorId, setActorId] = useState<string>();
    const [page, setPage] = useState(1);
    const state = useLuckRecovery(actorId, null, true, true, true, page);
    const { view, busy, message, confirm, setConfirm, act } = state;
    const selected = view?.investigators?.find(a => a.id === actorId);
    const audience = actorId ? selected?.name ?? 'this investigator' : 'everyone';
    return <>
        <section className="sd-ui-panel space-y-4 rounded-lg p-5" aria-label="Recovery session" aria-busy={busy}>
            <h2 className="text-xl font-semibold">Luck recovery</h2>
            <p>Choose who can recover Luck, then open a round. Each investigator gets one attempt.</p>
            {message && <p role="status">{message}</p>}
            {!view ? <p>{message ? 'Return to Keeper tools to reconnect.' : 'Loading recovery…'}</p> : <>
                <label className="block" htmlFor={investigatorSelectId}>Recovery for</label>
                <select id={investigatorSelectId} className={`${button} block w-full`} value={actorId ?? ''} disabled={busy}
                    onChange={event => setActorId(event.target.value || undefined)}>
                    <option value="">Everyone</option>
                    {view.investigators?.map(actor => <option key={actor.id} value={actor.id}>{actor.name}</option>)}
                </select>
                {(view.total ?? 0) > 50 && <div className="flex flex-wrap items-center gap-3">
                    <button className={button} disabled={busy || page === 1} onClick={() => { setActorId(undefined); setPage(page - 1); }}>Previous investigators</button>
                    <span>Page {page}</span>
                    <button className={button} disabled={busy || page * 50 >= (view.total ?? 0)} onClick={() => { setActorId(undefined); setPage(page + 1); }}>Next investigators</button>
                </div>}
                <p className="font-semibold">{view.round?.open ? `Recovery is open for ${audience}.` : actorId ? `Recovery is closed for ${audience}.` : 'No round is open for everyone.'}</p>
                {view.reason && <p>{view.reason}</p>}
                <div className="flex flex-wrap gap-3">
                    <button className={button} disabled={busy || !!view.reason} onClick={() => setConfirm('open')}>
                        {view.round?.open ? 'Open another round' : 'Open recovery'}
                    </button>
                    <button className={button} disabled={busy || !!actorId && !view.round?.open} onClick={() => setConfirm('close')}>
                        {actorId ? 'Close recovery' : 'Close all recovery'}
                    </button>
                </div>
            </>}
        </section>
        <section className="sd-ui-panel space-y-2 rounded-lg p-5">
            <h2 className="text-xl font-semibold">Foundry controls</h2>
            <p>Development Phase and skill marking are managed with Foundry’s Keeper tools. Enable Recoverable Luck points in Foundry’s CoC7 optional rules before opening recovery here.</p>
        </section>
        <ConfirmationModal isOpen={confirm !== null && !!view} title={`${confirm === 'close' ? 'Close' : 'Open'} recovery for ${audience}?`}
            message={confirm === 'close' ? actorId ? 'This investigator will no longer be able to recover in their current round.' : 'This closes recovery for everyone, including individual rounds.'
                : actorId ? 'This gives this investigator one new recovery attempt. Other investigators are unchanged.' : 'This gives every eligible investigator one new attempt and replaces any individual rounds.'}
            confirmLabel={confirm === 'close' ? 'Close round' : 'Open round'}
            onCancel={() => setConfirm(null)} onConfirm={() => act(confirm ?? 'status')} />
    </>;
}
