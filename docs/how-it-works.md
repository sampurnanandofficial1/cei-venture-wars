# How the simulation works

## State and replay
A session is a serializable game state plus an ordered action log. The reducer validates each action and returns a new state. A seed determines the shuffled event deck and any generated die rolls. Replaying the same seed and action log reconstructs the same state, subject to the session's mode configuration.

Local saves and exported JSON retain the Advanced configuration. Legacy Classic saves without that field remain loadable. Undo is implemented by replaying all actions except the last; Advanced undo must retain the original Advanced configuration.

## Venture value
A venture's final value is final Tech multiplied by its need-fulfilment multiplier. The multiplier starts at 1. Each fulfilled need contributes according to the qualifying source and disclosure. Founder score is the founder ownership share of venture value plus leftover venture tokens.

## Corporate score
Corporate score combines stake value, revenue-share points, unspent corporate tokens, learning points, copy points and (in Advanced Module A) relational points. Strategic corporates earn learning points; Financial corporates do not. The VC desk's displayed value is the VC ownership share of final venture value.

## Token accounting
Equity and liaison payments transfer tokens between corporate and venture accounts. VC funding transfers tokens from the VC desk to the venture. Supply-contract payments and burn remove tokens from circulation. A conservation audit therefore compares all player balances plus contract payments and burn payments with the initial supply.

## Luck decomposition
The project brief defines actual score as design baseline + event effect + dice effect. Expected score requires enumerating resolved copy outcomes, replaying the action log under each outcome and weighting each outcome by its probability. Design baseline repeats that expectation under neutralized events while preserving signed deal terms. The full D1/D2 implementation is still under verification; observed debrief totals must not be presented as the luck waterfall.
