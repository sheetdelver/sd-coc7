import type { ModuleRouteTable } from '@sheet-delver/sdk/server';
import { investigatorAction } from './investigator-action';
import { rollCheck } from './check-roll';

const apiRoutes: ModuleRouteTable = {
    'checks/roll': rollCheck,
    'investigator/action': investigatorAction,
};

export { apiRoutes };
