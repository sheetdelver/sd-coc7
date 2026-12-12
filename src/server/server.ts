import type { ModuleRouteTable } from '@sheet-delver/sdk/server';
import { rollCheck } from './check-roll';

const apiRoutes: ModuleRouteTable = {
    'checks/roll': rollCheck,
};

export { apiRoutes };
