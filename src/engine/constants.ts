export const ROUND_NAMES = ['Seed', 'Growth', 'Scale'] as const;
export const BASE_COPY_THRESHOLDS = [5, 4, 2] as const;
export const MIN_FOUNDER_OWNERSHIP = 20;
export const STARTING_VENTURE_TOKENS = 2;
export const STARTING_CORPORATE_TOKENS = 8;
export const STARTING_VC_TOKENS = 18;
export const VC_STAKE = 10;
export const VC_MAX_VENTURES_PER_ROUND = 2;
export const HOT_MARKET_VC_MAX_VENTURES = 3;
export const COPY_TECH_DAMAGE = 4;
export const SHORTFALL_TECH_DAMAGE = 2;
export const STRATEGIC_COPY_GAIN = 6;
export const FAILED_COPY_PENALTY = 2;
export const DISTRIBUTION_REVENUE_SHARE = 10;

export const VENTURES = {
  VoltMind: { name: 'VoltMind', product: 'EV battery-management system', tech: 10, burn: 3, needs: ['Manufacturing'], defence: 'Trade secret' },
  LeafPak: { name: 'LeafPak', product: 'Compostable packaging', tech: 8, burn: 2, needs: ['Manufacturing', 'Marketing'], defence: 'Patent' },
  FasalEye: { name: 'FasalEye', product: 'Crop-disease detection app', tech: 8, burn: 1, needs: ['Marketing'], defence: 'Patent' },
  PulseNode: { name: 'PulseNode', product: 'Wearable cardiac monitor', tech: 10, burn: 3, needs: ['Manufacturing', 'Marketing'], defence: 'Trade secret' },
} as const;
export type VentureId = keyof typeof VENTURES;
export const CORPORATES = {
  Aryavarta: { name: 'Aryavarta Industries', asset: 'Manufacturing' },
  Nexus: { name: 'Nexus Consumer Group', asset: 'Marketing' },
} as const;
export type CorporateId = keyof typeof CORPORATES;
export type EventId = 'Funding winter' | 'Hot market' | 'Court backs patent holders' | 'Supply-chain shock' | 'Demand boom' | 'Board shake-up' | 'Patent office backlog' | 'Internal politics at HQ' | 'Design standard emerges' | 'Neutral';
export const ADVANCED_EVENT_DECK: readonly EventId[] = ['Patent office backlog', 'Internal politics at HQ', 'Design standard emerges'];
export const EVENT_DECK: readonly EventId[] = [
  'Funding winter', 'Hot market', 'Court backs patent holders', 'Supply-chain shock', 'Demand boom', 'Board shake-up',
];
