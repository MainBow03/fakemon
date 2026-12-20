// All the maps added in stage 5 (towns, routes, gyms), merged into MAPS by maps.js.
import { TOWN_MAPS } from './maps-towns.js';
import { ROUTE_MAPS } from './maps-routes.js';
import { GYM_MAPS } from './maps-gyms.js';

export const WORLD_MAPS = { ...TOWN_MAPS, ...ROUTE_MAPS, ...GYM_MAPS };
