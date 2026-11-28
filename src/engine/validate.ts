import { CORPORATES, HOT_MARKET_VC_MAX_VENTURES, MIN_FOUNDER_OWNERSHIP, VC_MAX_VENTURES_PER_ROUND } from './constants';
import { boardHolder, foundersAfter, hasExclusivityConflict } from './rules';
import type { GameAction, GameState, ValidationResult } from './types';
import { canBuySupplyContract, supplyContractMeetsNeed, canUpgradeSeat } from './advanced';
const ok: ValidationResult = { ok: true };
const no = (reason: string, fix: string): ValidationResult => ({ ok: false, reason, fix });
export function validate(state: GameState, action: GameAction): ValidationResult {
  if (state.ended && action.type !== 'END_GAME') return no('The session has ended.', 'Start a new session to continue.');
  const round = state.round;
  switch (action.type) {
    case 'SET_EVENT':
      if (state.phase !== 'event') return no('Events can only be set at the event step.', 'Move to the event step first.');
      if (state.eventIndex >= state.eventDeck.length && !action.event) return no('The event deck is empty.', 'Enter a physical event card.');
      return ok;
    case 'SIGN_EQUITY': {
      if (state.phase !== 'negotiate') return no('Deals can only be signed during negotiate and sign.', 'Open the negotiate step.');
      const v = state.ventures[action.venture]; const c = state.corporates[action.corporate];
      if (!v || !c) return no('Unknown venture or corporate.', 'Choose a listed game team.');
      const prior = v.equityTies[action.corporate];
      if (state.mode === 'Advanced' && state.currentEvent === 'Internal politics at HQ'
        && state.deals.some(deal => deal.round === round && deal.kind === 'equity' && deal.investor === action.corporate && !deal.blocked))
        return no('Internal politics limits this corporate to one equity term sheet this round.', 'Wait until the next round; Distribution Agreements remain unaffected.');
      const liaisonCost = action.liaison && !prior?.liaison ? 1 : 0;
      if (!Number.isInteger(action.tokens) || action.tokens < 0 || action.tokens + liaisonCost > c.tokens) return no(`${c.id} does not have ${action.tokens} tokens.`, 'Reduce the token amount to the available balance.');
      if (!Number.isInteger(action.stake) || action.stake < 5 || action.stake > 40 || action.stake % 5 !== 0) return no('Stake must be 5–40% in 5% steps per sheet.', 'Choose 5%, 10%, 15%, 20%, 25%, 30%, 35% or 40%.');
      if (foundersAfter(state, action.venture, action.stake) < MIN_FOUNDER_OWNERSHIP) return no(`Founders would fall below ${MIN_FOUNDER_OWNERSHIP}%.`, 'Lower the stake so founders retain at least 20%.');
      if (hasExclusivityConflict(state, action.venture, action.corporate)) return no(`${action.corporate} cannot sign: the other corporate has exclusivity.`, 'Remove the conflicting deal; exclusivity cannot be withdrawn.');
      const holder = boardHolder(state, action.venture, action.corporate);
      if (holder && action.allowBoardBlock === undefined) return no(`${CORPORATES[holder].name} holds a board seat on ${action.venture}.`, 'Record the holder’s choice: allow or block this deal.');
      if (prior && !canUpgradeSeat(prior.governanceSeat ?? (prior.boardSeat ? 'board' : 'none'), action.governanceSeat ?? (action.boardSeat ? 'board' : (prior.governanceSeat ?? (prior.boardSeat ? 'board' : 'none'))))) return no('Governance seat cannot be downgraded.', 'Keep the existing seat or upgrade observer to board.');
      if (prior && prior.disclosureLocked && action.disclosure === 'Full') return no('This tie is locked at Selective disclosure after a SHARK attempt.', 'Keep Selective disclosure.');
      return ok;
    }
    case 'SIGN_VC': {
      if (state.phase !== 'negotiate') return no('VC deals can only be signed during negotiate and sign.', 'Open the negotiate step.');
      const v = state.ventures[action.venture];
      if (!v) return no('Unknown venture.', 'Choose a listed venture.');
      if (state.vcDealsByRound[round].includes(action.venture)) return no(`${action.venture} has already taken a VC deal this round.`, 'The VC desk funds each venture at most once per round.');
      const cap = state.currentEvent === 'Hot market' ? HOT_MARKET_VC_MAX_VENTURES : VC_MAX_VENTURES_PER_ROUND;
      if (state.vcDealsByRound[round].length >= cap) return no(`The VC desk has reached its ${cap}-venture limit this round.`, 'Try again in a later round.');
      const tokens = action.tokensOverride ?? (state.currentEvent === 'Funding winter' ? 1 : state.currentEvent === 'Hot market' ? 3 : 2);
      if (action.tokensOverride !== undefined && (!Number.isInteger(action.tokensOverride) || action.tokensOverride < 1 || action.tokensOverride > 3)) return no('Recorded VC terms must be between 1 and 3 tokens.', 'Use the signed VC token amount.');
      if (state.vcTokens < tokens) return no(`The VC desk has fewer than ${tokens} tokens available.`, 'The VC desk cannot borrow tokens.');
      if (foundersAfter(state, action.venture, 10) < MIN_FOUNDER_OWNERSHIP) return no('Founders would fall below 20%.', 'The VC desk deal requires 10% equity; check existing ownership.');
      return ok;
    }
    case 'BUY_SUPPLY_CONTRACT': {
      if (state.phase !== 'negotiate') return no('Supply contracts can only be bought during negotiation.', 'Open the negotiate step.');
      if (state.mode !== 'Advanced' || !state.advancedConfig?.modules.complementaryAssets) return no('Open Market contracts are not enabled.', 'Enable the Complementary Assets module in Advanced setup.');
      if (!canBuySupplyContract(action.venture, action.need)) return no(`${action.venture} ${action.need} is a specialized need and cannot be met by an Open Market contract.`, 'Only equity from the corporate owning the specialized asset can meet this need.');
      if (supplyContractMeetsNeed(state.supplyContracts ?? [], action.venture, action.need)) return no('This need already has an Open Market supply contract.', 'Each generic need can be contracted only once.');
      if (state.ventures[action.venture].tokens < 2) return no('The venture needs 2 tokens to buy this supply contract.', 'Raise funds before purchasing the contract.');
      return ok;
    }
    case 'SIGN_DISTRIBUTION':
      if (state.phase !== 'negotiate') return no('Distribution Agreements can only be signed during negotiate and sign.', 'Open the negotiate step.');
      if (state.ventures[action.venture].distributionAgreement) return no(`${action.venture} already has a Distribution Agreement.`, 'Only one Distribution Agreement per venture is allowed.');
      return ok;
    case 'REVEAL_OBJECTIVE':
      if (!state.corporates[action.corporate]) return no('Unknown corporate.', 'Choose a listed corporate.');
      return ok;
    case 'OPEN_SHARK_PHASE':
      return state.phase === 'negotiate' ? ok : no('The shark phase follows negotiation.', 'Finish negotiation first.');
    case 'RECORD_COPY_SLIP': {
      if (state.phase !== 'shark') return no('Copy slips are only accepted during the shark phase.', 'Open the shark phase.');
      const tie = state.ventures[action.venture]?.equityTies[action.corporate];
      if (!tie || tie.disclosure !== 'Full' || tie.attempted) return no('This tie is not eligible for a copy attempt.', 'Only an unused Full-disclosure tie can be copied.');
      if (state.copyAttempts.some(a => a.round === round && a.corporate === action.corporate && a.venture === action.venture)) return no('A copy slip is already recorded for this tie this round.', 'Resolve the recorded slip first.');
      return ok;
    }
    case 'RESOLVE_COPY': {
      if (state.phase !== 'shark') return no('Copy attempts can only be resolved during the shark phase.', 'Open the shark phase.');
      const attempt = state.copyAttempts[action.attemptIndex];
      if (!attempt || attempt.resolved) return no('Copy attempt not found or already resolved.', 'Choose an unresolved attempt.');
      if (action.roll !== undefined && (!Number.isInteger(action.roll) || action.roll < 1 || action.roll > 6)) return no('A die roll must be from 1 to 6.', 'Enter a valid six-sided die result.');
      return ok;
    }
    case 'RESOLVE_BURN':
      return state.phase === 'shark' && state.copyAttempts.every((attempt) => attempt.resolved) ? ok : no('Burn can only be resolved after all shark attempts are resolved.', 'Complete the shark phase first.');
    case 'NEXT_ROUND':
      return state.phase === 'burn' && round < 3 ? ok : no('There is no next round available now.', 'Resolve the current round burn first.');
    case 'END_GAME':
      return state.phase === 'scoring' || state.phase === 'ended' ? ok : no('The game can end after Round 3 scoring.', 'Complete all three rounds.');
    default: return no('Unsupported action.', 'Refresh the session and try again.');
  }
}
