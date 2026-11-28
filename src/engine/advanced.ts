import { CORPORATES, VENTURES, type CorporateId, type VentureId } from './constants';
import type { Disclosure, GameState } from './types';

/**
 * Advanced mode is opt-in. These types are deliberately separate from the
 * Classic GameState so the Classic save format and reducer remain unchanged.
 */
export type AdvancedModule = 'relationalRents' | 'complementaryAssets' | 'governanceRights';
export type GovernanceSeat = 'none' | 'observer' | 'board';
export type AssetSpecificity = 'generic' | 'specialized';
export type AdvancedEventId =
  | 'Patent office backlog'
  | 'Internal politics at HQ'
  | 'Design standard emerges';

export interface AdvancedConfig {
  mode: 'Advanced';
  modules: Record<AdvancedModule, boolean>;
}

export interface AdvancedGovernance {
  seat: GovernanceSeat;
  liaison: boolean;
}

export interface SupplyContract {
  venture: VentureId;
  need: 'Manufacturing' | 'Marketing';
  tokensPaid: 2;
  signedRound: 1 | 2 | 3;
}

export const DEFAULT_ADVANCED_CONFIG: AdvancedConfig = {
  mode: 'Advanced',
  modules: { relationalRents: true, complementaryAssets: true, governanceRights: true },
};

const NEED_SPECIFICITY: Record<VentureId, Partial<Record<'Manufacturing' | 'Marketing', AssetSpecificity>>> = {
  VoltMind: { Manufacturing: 'specialized' },
  LeafPak: { Manufacturing: 'generic', Marketing: 'generic' },
  FasalEye: { Marketing: 'generic' },
  PulseNode: { Manufacturing: 'specialized', Marketing: 'generic' },
};

export function needSpecificity(venture: VentureId, need: 'Manufacturing' | 'Marketing'): AssetSpecificity {
  return NEED_SPECIFICITY[venture][need] ?? 'generic';
}

export function isGenericNeed(venture: VentureId, need: 'Manufacturing' | 'Marketing'): boolean {
  return needSpecificity(venture, need) === 'generic';
}

export function canBuySupplyContract(venture: VentureId, need: 'Manufacturing' | 'Marketing'): boolean {
  return isGenericNeed(venture, need);
}

export function supplyContractMeetsNeed(
  contracts: readonly SupplyContract[],
  venture: VentureId,
  need: 'Manufacturing' | 'Marketing',
): boolean {
  return contracts.some(contract => contract.venture === venture && contract.need === need);
}

export function needOwner(need: 'Manufacturing' | 'Marketing'): CorporateId {
  return need === 'Manufacturing' ? 'Aryavarta' : 'Nexus';
}

/** A tie earns a relational rent only after two consecutive Full-disclosure rounds. */
export function isTrustedTieInRound(
  state: GameState,
  venture: VentureId,
  corporate: CorporateId,
  round: 1 | 2 | 3,
): boolean {
  if (round === 1) return false;
  const tie = state.ventures[venture].equityTies[corporate];
  if (!tie) return false;
  const previous = (round - 1) as 1 | 2 | 3;
  const disclosureFor = (r: 1 | 2 | 3): Disclosure => tie.disclosureByRound[r] ?? tie.disclosure;
  const betrayed = state.copyAttempts.some(
    attempt => attempt.venture === venture && attempt.corporate === corporate && attempt.round <= round,
  );
  return !betrayed && disclosureFor(previous) === 'Full' && disclosureFor(round) === 'Full';
}

export interface RelationalRentResult {
  ventureTechByTie: number;
  corporatePointsByTie: number;
  forfeited: boolean;
}

/** One Tech and one relational point per Trusted tie/round; betrayal forfeits points only. */
export function relationalRentForTie(
  state: GameState,
  venture: VentureId,
  corporate: CorporateId,
  throughRound: 1 | 2 | 3 = state.round,
): RelationalRentResult {
  const earnedRounds = ([1, 2, 3] as const).filter(
    round => round <= throughRound && isTrustedTieInRound(state, venture, corporate, round),
  );
  const forfeited = state.copyAttempts.some(
    attempt => attempt.venture === venture && attempt.corporate === corporate && attempt.round <= throughRound,
  );
  return {
    ventureTechByTie: earnedRounds.length,
    corporatePointsByTie: forfeited ? 0 : earnedRounds.length,
    forfeited,
  };
}

export function governanceLearningPerRound(
  objective: 'Strategic' | 'Financial',
  disclosure: Disclosure,
  governance: AdvancedGovernance,
): number {
  if (objective !== 'Strategic') return 0;
  return (disclosure === 'Full' ? 2 : 1)
    + (governance.seat === 'none' ? 0 : 1)
    + (governance.liaison ? 1 : 0);
}

export function canUpgradeSeat(current: GovernanceSeat, proposed: GovernanceSeat): boolean {
  const rank: Record<GovernanceSeat, number> = { none: 0, observer: 1, board: 2 };
  return rank[proposed] >= rank[current];
}

export function liaisonSigningTransfer(): number {
  return 1;
}

export function isAdvancedEvent(event: string): event is AdvancedEventId {
  return event === 'Patent office backlog'
    || event === 'Internal politics at HQ'
    || event === 'Design standard emerges';
}

/** Contract payments are removed from circulation, not transferred to a player. */
export function contractTokensRemoved(contracts: readonly SupplyContract[]): number {
  return contracts.reduce((total, contract) => total + contract.tokensPaid, 0);
}

/** The corporate that owns the asset is the only eligible equity counterparty for a specialized need. */
export function specializedNeedOwner(venture: VentureId, need: 'Manufacturing' | 'Marketing'): CorporateId | null {
  if (needSpecificity(venture, need) !== 'specialized') return null;
  return needOwner(need);
}

export function corporateAssetName(corporate: CorporateId): string {
  return CORPORATES[corporate].asset;
}

export function ventureNeeds(venture: VentureId): readonly ('Manufacturing' | 'Marketing')[] {
  return VENTURES[venture].needs;
}
