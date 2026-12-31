import type { CityId } from '../journeyTypes';
import { BANGKOK } from './bangkok';
import { CHIANG_MAI } from './chiangMai';
import { PATTAYA } from './pattaya';
import type { WorldLayout } from './worldTypes';

export const WORLD_LAYOUTS: Partial<Record<CityId, WorldLayout>> = {
  'chiang-mai': CHIANG_MAI,
  bangkok: BANGKOK,
  pattaya: PATTAYA,
};
