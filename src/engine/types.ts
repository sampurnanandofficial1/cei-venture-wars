import type { CorporateId, EventId, VentureId } from './constants';
import type { AdvancedConfig, GovernanceSeat, SupplyContract } from './advanced';

export type Disclosure = 'Selective' | 'Full';
export type Objective = 'Strategic' | 'Financial';
export type Phase = 'briefing' | 'event' | 'negotiate' | 'shark' | 'burn' | 'scoring' | 'ended';
export interface EquityTie {
  corporate: CorporateId;
  venture: VentureId;
  tokensInvested: number;
  stake: number;
  boardSeat: boolean;
  governanceSeat?: GovernanceSeat;
  liaison?: boolean;
  disclosure: Disclosure;
  disclosureByRound: Partial<Record<1 | 2 | 3, Disclosure>>;
  disclosureLocked: boolean;
  exclusivity: boolean;
  attempted: boolean;
  relationalPointsEarned?: number;
  copyRound?: 1 | 2 | 3;
}
export interface VentureState {
  id: VentureId;
  tech: number;
  tokens: number;
  founderOwnership: number;
  vcStake: number;
  equityTies: Partial<Record<CorporateId, EquityTie>>;
  distributionAgreement: boolean;
  shortfalls: number[];
}
export interface CorporateState {
  id: CorporateId;
  tokens: number;
  objective: Objective;
  revealed: boolean;
  sharkBadges: number;
  copyPoints: number;
  learningPoints: number;
  relationalPoints: number;
  revenueSharePoints: number;
}
export interface CopyAttempt {
  corporate: CorporateId;
  venture: VentureId;
  round: 1 | 2 | 3;
  threshold: number;
  roll?: number;
  success?: boolean;
  resolved: boolean;
  eligible: boolean;
}
export interface DealRecord {
  kind: 'equity' | 'vc' | 'distribution';
  round: 1 | 2 | 3;
  venture: VentureId;
  investor: CorporateId | 'VC desk' | 'Nexus';
  tokens: number;
  stake: number;
  disclosure?: Disclosure;
  boardSeat?: boolean;
  exclusivity?: boolean;
  blocked?: boolean;
}
export interface GameState {
  schemaVersion: 1;
  sessionId: string;
  tableName: string;
  seed: number;
  rngState: number;
  mode: 'Classic' | 'Advanced';
  advancedConfig?: AdvancedConfig;
  supplyContracts?: SupplyContract[];
  round: 1 | 2 | 3;
  phase: Phase;
  eventDeck: EventId[];
  eventIndex: number;
  currentEvent?: EventId;
  ventures: Record<VentureId, VentureState>;
  corporates: Record<CorporateId, CorporateState>;
  vcTokens: number;
  vcDealsByRound: Record<1 | 2 | 3, VentureId[]>;
  deals: DealRecord[];
  copyAttempts: CopyAttempt[];
  ledger: string[];
  log: GameAction[];
  ended: boolean;
}
export type GameAction =
  | { type: 'SET_EVENT'; event?: EventId }
  | { type: 'SIGN_EQUITY'; venture: VentureId; corporate: CorporateId; tokens: number; stake: number; disclosure: Disclosure; boardSeat: boolean; exclusivity: boolean; allowBoardBlock?: boolean; governanceSeat?: GovernanceSeat; liaison?: boolean }
  | { type: 'SIGN_VC'; venture: VentureId; tokensOverride?: number }
  | { type: 'SIGN_DISTRIBUTION'; venture: VentureId }
  | { type: 'BUY_SUPPLY_CONTRACT'; venture: VentureId; need: 'Manufacturing' | 'Marketing' }
  | { type: 'REVEAL_OBJECTIVE'; corporate: CorporateId }
  | { type: 'OPEN_SHARK_PHASE' }
  | { type: 'RECORD_COPY_SLIP'; corporate: CorporateId; venture: VentureId }
  | { type: 'RESOLVE_COPY'; attemptIndex: number; roll?: number }
  | { type: 'RESOLVE_BURN' }
  | { type: 'NEXT_ROUND' }
  | { type: 'END_GAME' };
export interface ValidationResult { ok: boolean; reason?: string; fix?: string }
