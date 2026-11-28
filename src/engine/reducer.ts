import { ADVANCED_EVENT_DECK, CORPORATES, EVENT_DECK, SHORTFALL_TECH_DAMAGE, STRATEGIC_COPY_GAIN, FAILED_COPY_PENALTY, COPY_TECH_DAMAGE, STARTING_CORPORATE_TOKENS, STARTING_VC_TOKENS, STARTING_VENTURE_TOKENS, VENTURES, type CorporateId, type EventId, type VentureId } from './constants';
import { randomInt, shuffle } from './rng';
import { copyThreshold, needMet } from './rules';
import { validate } from './validate';
import type { CorporateState, GameAction, GameState, VentureState } from './types';
import type { AdvancedConfig } from './advanced';
import { isTrustedTieInRound, governanceLearningPerRound, canUpgradeSeat, liaisonSigningTransfer } from './advanced';

export function createGame(seed = 20261128, tableName = 'Table A', sessionId = `sws-${seed}`, advancedConfig?: AdvancedConfig): GameState {
  const deck = advancedConfig ? [...EVENT_DECK, ...(advancedConfig.mode === 'Advanced' ? ADVANCED_EVENT_DECK : [])] : [...EVENT_DECK];
  const shuffled = shuffle(deck, seed >>> 0);
  const ventures = {} as Record<VentureId, VentureState>;
  for (const id of Object.keys(VENTURES) as VentureId[]) ventures[id] = {
    id, tech: VENTURES[id].tech, tokens: STARTING_VENTURE_TOKENS, founderOwnership: 100, vcStake: 0,
    equityTies: {}, distributionAgreement: false, shortfalls: [],
  };
  const corporates = {} as Record<CorporateId, CorporateState>;
  for (const id of Object.keys(CORPORATES) as CorporateId[]) corporates[id] = {
    id, tokens: STARTING_CORPORATE_TOKENS, objective: id === 'Aryavarta' ? 'Strategic' : 'Financial',
    revealed: false, sharkBadges: 0, copyPoints: 0, learningPoints: 0, relationalPoints: 0, revenueSharePoints: 0,
  };
  return {
    schemaVersion: 1, sessionId, tableName, seed: seed >>> 0, rngState: shuffled.state, mode: advancedConfig ? 'Advanced' : 'Classic',
    ...(advancedConfig ? { advancedConfig: { ...advancedConfig, modules: { ...advancedConfig.modules } }, supplyContracts: [] } : {}),
    round: 1, phase: 'event', eventDeck: shuffled.items, eventIndex: 0, ventures, corporates,
    vcTokens: STARTING_VC_TOKENS, vcDealsByRound: { 1: [], 2: [], 3: [] }, deals: [], copyAttempts: [], ledger: [], log: [], ended: false,
  };
}
function addLog(state: GameState, action: GameAction, message: string): GameState {
  return { ...state, log: [...state.log, action], ledger: [message, ...state.ledger] };
}
function applyEvent(state: GameState, event: EventId): GameState {
  const next = { ...state, currentEvent: event, phase: 'negotiate' as const, eventIndex: state.eventIndex + 1 };
  if (event === 'Board shake-up') {
    next.corporates = { Aryavarta: { ...state.corporates.Aryavarta, revealed: true }, Nexus: { ...state.corporates.Nexus, revealed: true } };
  }
  return next;
}
export function reduce(state: GameState, action: GameAction): GameState {
  const check = validate(state, action);
  if (!check.ok) throw new Error(`${check.reason} ${check.fix}`);
  let next = state;
  switch (action.type) {
    case 'SET_EVENT': {
      const event = action.event ?? state.eventDeck[0]!;
      const remainingDeck = state.eventDeck.filter((card, index) => action.event ? !(card === event && index === state.eventDeck.indexOf(event)) : index !== 0);
      next = { ...applyEvent(state, event), eventDeck: remainingDeck };
      return addLog(next, action, `Round ${state.round}: event — ${event}`);
    }
    case 'SIGN_EQUITY': {
      const holder = action.corporate === 'Aryavarta' ? 'Nexus' : 'Aryavarta';
      const holderTie = state.ventures[action.venture].equityTies[holder];
      const hasBoardHolder = Boolean(holderTie?.governanceSeat === 'board' || holderTie?.boardSeat);
      if (hasBoardHolder && action.allowBoardBlock === false) {
        const blocked = { kind: 'equity' as const, round: state.round, venture: action.venture, investor: action.corporate, tokens: action.tokens, stake: action.stake, disclosure: action.disclosure, boardSeat: action.boardSeat, exclusivity: action.exclusivity, blocked: true };
        return addLog({ ...state, deals: [...state.deals, blocked] }, action, `${holder} blocks ${action.corporate}’s proposed deal with ${action.venture}`);
      }
      const v = state.ventures[action.venture]; const c = state.corporates[action.corporate];
      const old = v.equityTies[action.corporate];
      const proposedSeat = action.governanceSeat ?? (action.boardSeat ? 'board' : 'none');
      const seat = old && !canUpgradeSeat(old.governanceSeat ?? (old.boardSeat ? 'board' : 'none'), proposedSeat) ? (old.governanceSeat ?? (old.boardSeat ? 'board' : 'none')) : proposedSeat;
      const liaison = Boolean(old?.liaison || action.liaison);
      const liaisonTransfer = action.liaison && !old?.liaison ? liaisonSigningTransfer() : 0;
      const tie = old ? { ...old, tokensInvested: old.tokensInvested + action.tokens, stake: old.stake + action.stake,
        governanceSeat: seat, liaison, boardSeat: seat === 'board' || old.boardSeat, disclosure: old.disclosureLocked ? 'Selective' as const : action.disclosure,
        disclosureByRound: { ...old.disclosureByRound, [state.round]: old.disclosureLocked ? 'Selective' as const : action.disclosure },
        exclusivity: old.exclusivity || action.exclusivity }
        : { corporate: action.corporate, venture: action.venture, tokensInvested: action.tokens, stake: action.stake,
          boardSeat: seat === 'board', governanceSeat: seat, liaison, disclosure: action.disclosure, disclosureByRound: { [state.round]: action.disclosure },
          disclosureLocked: false, exclusivity: action.exclusivity, attempted: false };
      next = { ...state, ventures: { ...state.ventures, [action.venture]: { ...v,
        tokens: v.tokens + action.tokens + liaisonTransfer, founderOwnership: v.founderOwnership - action.stake,
        equityTies: { ...v.equityTies, [action.corporate]: tie } } },
        corporates: { ...state.corporates, [action.corporate]: { ...c, tokens: c.tokens - action.tokens - liaisonTransfer } },
        deals: [...state.deals, { kind: 'equity', round: state.round, venture: action.venture, investor: action.corporate, tokens: action.tokens, stake: action.stake, disclosure: action.disclosure, boardSeat: action.boardSeat, exclusivity: action.exclusivity }] };
      return addLog(next, action, `Round ${state.round}: ${action.corporate} signs ${action.venture} equity — ${action.tokens} tokens, ${action.stake}%, ${action.disclosure}`);
    }
    case 'SIGN_VC': {
      const tokens = action.tokensOverride ?? (state.currentEvent === 'Funding winter' ? 1 : state.currentEvent === 'Hot market' ? 3 : 2);
      const v = state.ventures[action.venture];
      next = { ...state, vcTokens: state.vcTokens - tokens, vcDealsByRound: { ...state.vcDealsByRound, [state.round]: [...state.vcDealsByRound[state.round], action.venture] },
        ventures: { ...state.ventures, [action.venture]: { ...v, tokens: v.tokens + tokens, founderOwnership: v.founderOwnership - 10, vcStake: v.vcStake + 10 } },
        deals: [...state.deals, { kind: 'vc', round: state.round, venture: action.venture, investor: 'VC desk', tokens, stake: 10 }] };
      return addLog(next, action, `Round ${state.round}: VC desk funds ${action.venture} — ${tokens} tokens for 10%`);
    }
    case 'SIGN_DISTRIBUTION': {
      const v = state.ventures[action.venture];
      next = { ...state, ventures: { ...state.ventures, [action.venture]: { ...v, distributionAgreement: true } },
        deals: [...state.deals, { kind: 'distribution', round: state.round, venture: action.venture, investor: 'Nexus', tokens: 0, stake: 0 }] };
      return addLog(next, action, `Round ${state.round}: Nexus signs a Distribution Agreement with ${action.venture}`);
    }
    case 'BUY_SUPPLY_CONTRACT': {
      const contracts = state.supplyContracts ?? [];
      const contract = { venture: action.venture, need: action.need, tokensPaid: 2 as const, signedRound: state.round };
      next = { ...state, ventures: { ...state.ventures, [action.venture]: { ...state.ventures[action.venture], tokens: state.ventures[action.venture].tokens - 2 } },
        supplyContracts: [...contracts, contract] };
      return addLog(next, action, `Round ${state.round}: ${action.venture} buys an Open Market ${action.need} supply contract — 2 tokens paid to bank`);
    }
    case 'REVEAL_OBJECTIVE': {
      const c = state.corporates[action.corporate];
      next = { ...state, corporates: { ...state.corporates, [action.corporate]: { ...c, revealed: true } } };
      return addLog(next, action, `${c.id} reveals its ${c.objective} objective`);
    }
    case 'OPEN_SHARK_PHASE':
      next = { ...state, phase: 'shark' };
      return addLog(next, action, `Round ${state.round}: shark phase opens`);
    case 'RECORD_COPY_SLIP': {
      const threshold = copyThreshold(state, action.venture);
      const attempt = { corporate: action.corporate, venture: action.venture, round: state.round, threshold, resolved: false, eligible: threshold > 0 };
      next = { ...state, copyAttempts: [...state.copyAttempts, attempt] };
      return addLog(next, action, `${action.corporate} records a copy slip for ${action.venture}`);
    }
    case 'RESOLVE_COPY': {
      const attempt = state.copyAttempts[action.attemptIndex]!;
      if (!attempt.eligible) {
        const attempts = state.copyAttempts.map((a, i) => i === action.attemptIndex ? { ...a, resolved: true } : a);
        next = { ...state, copyAttempts: attempts };
        return addLog(next, action, `${attempt.corporate}'s copy slip is turned down privately: threshold ${attempt.threshold}`);
      }
      const rolled = action.roll === undefined ? randomInt(state.rngState, 1, 6) : { value: action.roll, state: state.rngState };
      const success = rolled.value <= attempt.threshold;
      const c = state.corporates[attempt.corporate]; const v = state.ventures[attempt.venture];
      const tie = v.equityTies[attempt.corporate]!;
      const updatedTie = { ...tie, attempted: true, copyRound: state.round, disclosureLocked: true, disclosure: 'Selective' as const, relationalPointsEarned: 0 };
      const attempts = state.copyAttempts.map((a, i) => i === action.attemptIndex ? { ...a, roll: rolled.value, success, resolved: true } : a);
      next = { ...state, rngState: rolled.state, copyAttempts: attempts,
        ventures: { ...state.ventures, [attempt.venture]: { ...v, tech: success ? Math.max(0, v.tech - COPY_TECH_DAMAGE) : v.tech,
          equityTies: { ...v.equityTies, [attempt.corporate]: updatedTie } } },
        corporates: { ...state.corporates, [attempt.corporate]: { ...c, relationalPoints: Math.max(0, c.relationalPoints - (tie.relationalPointsEarned ?? 0)), sharkBadges: c.sharkBadges + 1,
          copyPoints: c.copyPoints + (success ? (c.objective === 'Strategic' ? STRATEGIC_COPY_GAIN : 0) : -FAILED_COPY_PENALTY) } } };
      return addLog(next, action, `${attempt.corporate} copied ${attempt.venture}: threshold ${attempt.threshold}, roll ${rolled.value}, ${success ? 'success' : 'failure'}; SHARK badge awarded`);
    }
    case 'RESOLVE_BURN': {
      const ventures = { ...state.ventures };
      // Module A trust is resolved after SHARK and before this round's event effects.
      if (state.mode === 'Advanced' && state.advancedConfig?.modules.relationalRents) {
        for (const id of Object.keys(VENTURES) as VentureId[]) {
          const v = ventures[id]; const ties = { ...v.equityTies }; let rent = 0;
          for (const cid of Object.keys(CORPORATES) as CorporateId[]) {
            const tie = ties[cid];
            if (tie && isTrustedTieInRound(state, id, cid, state.round)) {
              rent += 1;
              ties[cid] = { ...tie, relationalPointsEarned: (tie.relationalPointsEarned ?? 0) + 1 };
              const corporate = state.corporates[cid];
              state = { ...state, corporates: { ...state.corporates, [cid]: { ...corporate, relationalPoints: corporate.relationalPoints + 1 } } };
            }
          }
          if (rent) ventures[id] = { ...v, tech: v.tech + rent, equityTies: ties };
        }
      }
      // C7: event effects resolve after SHARK and relational trust, before token burn.
      if (state.currentEvent === 'Supply-chain shock') for (const id of Object.keys(VENTURES) as VentureId[]) {
        if (VENTURES[id].needs.some((need) => need === 'Manufacturing') && !needMet(state, id, 'Manufacturing')) {
          ventures[id] = { ...ventures[id], tech: Math.max(0, ventures[id].tech - 1) };
        }
      }
      if (state.currentEvent === 'Demand boom') for (const id of Object.keys(VENTURES) as VentureId[]) {
        if (needMet(state, id, 'Marketing')) ventures[id] = { ...ventures[id], tech: ventures[id].tech + 2 };
      }
      if (state.mode === 'Advanced' && state.currentEvent === 'Design standard emerges') {
        for (const id of Object.keys(VENTURES) as VentureId[]) {
          const allNeedsMet = VENTURES[id].needs.every(need => needMet(state, id, need));
          ventures[id] = { ...ventures[id], tech: Math.max(0, ventures[id].tech + (allNeedsMet ? 2 : -1)) };
        }
      }
      for (const id of Object.keys(VENTURES) as VentureId[]) {
        const v = ventures[id]; const due = VENTURES[id].burn; const paid = Math.min(v.tokens, due); const short = paid < due;
        ventures[id] = { ...v, tokens: v.tokens - paid, tech: short ? Math.max(0, v.tech - SHORTFALL_TECH_DAMAGE) : v.tech,
          shortfalls: short ? [...v.shortfalls, due - paid] : v.shortfalls };
      }
      const corporates = { ...state.corporates };
      for (const cid of Object.keys(CORPORATES) as CorporateId[]) {
        const corporate = corporates[cid];
        const learning = corporate.objective === 'Strategic' ? (Object.values(ventures).reduce((sum, v) => {
          const tie = v.equityTies[cid]; if (!tie) return sum;
          const disclosure = tie.disclosureByRound[state.round] ?? tie.disclosure;
          return sum + (state.mode === 'Advanced' && state.advancedConfig?.modules.governanceRights
            ? governanceLearningPerRound(corporate.objective, disclosure, { seat: tie.governanceSeat ?? (tie.boardSeat ? 'board' : 'none'), liaison: Boolean(tie.liaison) })
            : (disclosure === 'Full' ? 2 : 1) + (tie.boardSeat ? 1 : 0));
        }, 0)) : 0;
        corporates[cid] = { ...corporate, learningPoints: corporate.learningPoints + learning };
      }
      next = { ...state, ventures, corporates, phase: state.round === 3 ? 'scoring' : 'burn', ledger: state.ledger };
      return addLog(next, action, `Round ${state.round}: burn resolved; tokens paid and shortfalls applied`);
    }
    case 'NEXT_ROUND': {
      const round = (state.round + 1) as 1 | 2 | 3;
      const ventures = { ...state.ventures };
      for (const id of Object.keys(VENTURES) as VentureId[]) {
        const v = ventures[id]; const ties = { ...v.equityTies };
        for (const cid of Object.keys(CORPORATES) as CorporateId[]) {
          const tie = ties[cid]; if (tie) ties[cid] = { ...tie, disclosureByRound: { ...tie.disclosureByRound, [round]: tie.disclosureLocked ? 'Selective' : tie.disclosure } };
        }
        ventures[id] = { ...v, equityTies: ties };
      }
      const withoutCurrentEvent = { ...state }; delete withoutCurrentEvent.currentEvent;
      next = { ...withoutCurrentEvent, round, phase: 'event', ventures };
      return addLog(next, action, `Round ${round}: ${round === 2 ? 'Growth' : 'Scale'} begins`);
    }
    case 'END_GAME':
      next = { ...state, phase: 'ended', ended: true };
      return addLog(next, action, 'Session ended');
  }
}
