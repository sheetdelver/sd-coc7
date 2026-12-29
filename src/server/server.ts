import type { ModuleRouteTable } from '@sheet-delver/sdk/server';
import { investigatorAction } from './investigator-action';
import { luckRecovery, keeperRecovery } from './luck-recovery';
import { rollCheck } from './check-roll';

const apiRoutes: ModuleRouteTable = {
    'luck/recovery': luckRecovery,
    'luck/keeper': keeperRecovery,
    'checks/roll': rollCheck,
    'investigator/action': investigatorAction,
};

export { apiRoutes };
