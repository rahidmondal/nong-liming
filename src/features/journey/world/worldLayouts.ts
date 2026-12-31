import type { CityId } from '../journeyTypes';
import { CHIANG_MAI } from './chiangMai';
import type { WorldLayout } from './worldTypes';

export const WORLD_LAYOUTS: Partial<Record<CityId, WorldLayout>> = {
  'chiang-mai': CHIANG_MAI,
};
