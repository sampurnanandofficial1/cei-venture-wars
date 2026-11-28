import { BASE_COPY_THRESHOLDS, CORPORATES, MIN_FOUNDER_OWNERSHIP, VENTURES, type CorporateId, type VentureId } from './constants';
import type { Disclosure, GameState } from './types';
import { supplyContractMeetsNeed } from './advanced';

export function equityTie(state: GameState, venture: VentureId, corporate: CorporateId) {
  return state.ventures[venture].equityTies[corporate];
}
export function manufacturingMet(state: GameState, venture: VentureId): boolean {
  return Boolean(equityTie(state, venture, 'Aryavarta'));
}
export function marketingMet(state: GameState, venture: VentureId): boolean {
  return Boolean(equityTie(state, venture, 'Nexus')) || state.ventures[venture].distributionAgreement;
}
export function needMet(state: GameState, venture: VentureId, need: 'Manufacturing' | 'Marketing'): boolean {
  const equityOrDistribution = need === 'Manufacturing' ? manufacturingMet(state, venture) : marketingMet(state, venture);
  return equityOrDistribution || (state.mode === 'Advanced' && Boolean(state.advancedConfig?.modules.complementaryAssets)
    && supplyContractMeetsNeed(state.supplyContracts ?? [], venture, need));
}
export function multiplier(state: GameState, venture: VentureId): number {
  let value = 1;
  for (const need of VENTURES[venture].needs) {
    const tie = need === 'Manufacturing' ? equityTie(state, venture, 'Aryavarta') : equityTie(state, venture, 'Nexus');
    if (tie) value += tie.disclosure === 'Full' ? 2 : 1;
    else if (need === 'Marketing' && state.ventures[venture].distributionAgreement) value += 1;
    else if (state.mode === 'Advanced' && state.advancedConfig?.modules.complementaryAssets
      && supplyContractMeetsNeed(state.supplyContracts ?? [], venture, need)) value += 1;
  }
  return value;
}
export function copyThreshold(state: GameState, venture: VentureId, round = state.round): number {
  const patentPenalty = VENTURES[venture].defence === 'Patent'
    ? (state.currentEvent === 'Patent office backlog' && state.mode === 'Advanced' ? 0 : state.currentEvent === 'Court backs patent holders' ? 2 : 1) : 0;
  const vcPenalty = state.ventures[venture].vcStake > 0 ? 1 : 0;
  return BASE_COPY_THRESHOLDS[round - 1]! - patentPenalty - vcPenalty;
}
export function foundersAfter(state: GameState, venture: VentureId, additionalStake = 0): number {
  return state.ventures[venture].founderOwnership - additionalStake;
}
export function hasExclusivityConflict(state: GameState, venture: VentureId, corporate: CorporateId): boolean {
  const other: CorporateId = corporate === 'Aryavarta' ? 'Nexus' : 'Aryavarta';
  return Boolean(state.ventures[venture].equityTies[other]?.exclusivity);
}
export function boardHolder(state: GameState, venture: VentureId, corporate: CorporateId): CorporateId | undefined {
  const other: CorporateId = corporate === 'Aryavarta' ? 'Nexus' : 'Aryavarta';
  return state.ventures[venture].equityTies[other]?.boardSeat ? other : undefined;
}
export function disclosureInForce(tie: { disclosure: Disclosure; disclosureLocked: boolean; disclosureByRound: Partial<Record<1|2|3, Disclosure>> }, round: 1|2|3): Disclosure {
  return tie.disclosureByRound[round] ?? tie.disclosure;
}
export function currentNeedStatus(state: GameState, venture: VentureId) {
  return { Manufacturing: manufacturingMet(state, venture), Marketing: marketingMet(state, venture) };
}
export function corporateAsset(corporate: CorporateId) { return CORPORATES[corporate].asset; }
export function founderFloor() { return MIN_FOUNDER_OWNERSHIP; }
