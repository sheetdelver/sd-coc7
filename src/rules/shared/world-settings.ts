import type { ModuleWorldSnapshot } from '@sheet-delver/sdk';

/** Native CoC7 settings; unknown is never permission to develop or auto-mark. */
export function developmentSettings(world?: Readonly<ModuleWorldSnapshot>) {
    const read = (key: string): boolean | null => {
        if (world?.identity.systemId !== 'CoC7') return null;
        const result = world.settings[`CoC7.${key}`];
        return result && result.status !== 'unavailable' && typeof result.value === 'boolean' ? result.value : null;
    };
    return { phase: read('developmentEnabled'), marking: read('xpEnabled') };
}
