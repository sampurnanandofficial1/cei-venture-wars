import React, { useState } from 'react';

type Drill = { title: string; scenario: string; question: string; choices: { label: string; correct: boolean; feedback: string }[] };
export const SOLO_DRILLS: Drill[] = [
  {
    title: 'Complementary assets',
    scenario: 'VoltMind needs a Manufacturing partner. Aryavarta owns the manufacturing asset. Open Market offers a two-token supply contract.',
    question: 'Which route can fulfil VoltMind’s specialized Manufacturing need?',
    choices: [
      { label: 'Buy the Open Market contract', correct: false, feedback: 'Specialized Manufacturing cannot be bought through a generic supply contract. It requires an equity tie with Aryavarta.' },
      { label: 'Negotiate an Aryavarta equity tie', correct: true, feedback: 'Correct. Specialized needs are met only by an equity tie with the corporate that owns the complementary asset.' },
      { label: 'Sign a Nexus Distribution Agreement', correct: false, feedback: 'A Distribution Agreement provides Marketing access; it does not satisfy specialized Manufacturing.' },
    ],
  },
  {
    title: 'Disclosure and trust',
    scenario: 'A corporate tie has Full disclosure in Round 1 and Round 2, and no copy attempt has been made.',
    question: 'When can this tie first earn a relational rent under Module A?',
    choices: [
      { label: 'At the end of Round 1', correct: false, feedback: 'A tie cannot have Full disclosure in both the current and previous round during Round 1.' },
      { label: 'At the end of Round 2', correct: true, feedback: 'Correct. Trust requires Full disclosure in two consecutive rounds and no copy attempt on the tie.' },
      { label: 'Only after Round 3', correct: false, feedback: 'The two-round condition is already met at the end of Round 2.' },
    ],
  },
  {
    title: 'Governance rights',
    scenario: 'A Strategic corporate considers an Observer seat or a Board seat. The venture wants learning benefits but wants to avoid a board-level blocking right.',
    question: 'Which seat provides the learning point without a blocking right?',
    choices: [
      { label: 'Observer', correct: true, feedback: 'Correct. Observer earns the same governance learning point as Board, but has no blocking right.' },
      { label: 'Board', correct: false, feedback: 'Board carries the blocking right; it is not required merely to earn the governance learning point.' },
      { label: 'No seat', correct: false, feedback: 'No seat does not provide the seat-related learning point.' },
    ],
  },
  {
    title: 'Separating luck from design',
    scenario: 'A venture’s actual score is 10.9, expected score is 14.2 and neutral-event baseline is 14.2.',
    question: 'What is the correct decomposition?',
    choices: [
      { label: 'Event effect +3.3; dice effect 0', correct: false, feedback: 'The actual score is below expected, not above it.' },
      { label: 'Event effect 0; dice effect −3.3', correct: true, feedback: 'Correct. Expected equals baseline, so event effect is zero; actual minus expected is −3.3.' },
      { label: 'Event effect −3.3; dice effect 0', correct: false, feedback: 'The difference between expected and baseline is zero; the shortfall is the dice effect.' },
    ],
  },
];

export function scoreSoloAnswers(answers: Record<number, number>): number {
  return SOLO_DRILLS.reduce((score, drill, index) => score + (drill.choices[answers[index] ?? -1]?.correct ? 1 : 0), 0);
}

export function SoloPractice() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [active, setActive] = useState(0);
  const drill = SOLO_DRILLS[active]!;
  const selected = answers[active];
  const finished = Object.keys(answers).length === SOLO_DRILLS.length;
  return <section className="panel solo-practice">
    <div className="eyebrow">INDIVIDUAL PRACTICE · NO LIVE SESSION REQUIRED</div>
    <h2>Solo practice arena</h2>
    <p>Work through four decision drills drawn from the Classic and Advanced rules. Select an answer to receive immediate feedback, then review your score and retry.</p>
    <div className="metrics"><div className="metric"><small>DRILL</small><b>{active + 1} / {SOLO_DRILLS.length}</b></div><div className="metric"><small>ANSWERED</small><b>{Object.keys(answers).length} / {SOLO_DRILLS.length}</b></div><div className="metric"><small>SCORE</small><b>{scoreSoloAnswers(answers)} / {SOLO_DRILLS.length}</b></div></div>
    <div className="event"><small>CASE · {drill.title.toUpperCase()}</small><p>{drill.scenario}</p><h3>{drill.question}</h3></div>
    <div className="solo-choices">{drill.choices.map((choice, index) => <button key={choice.label} className={selected===index?'active':''} onClick={()=>setAnswers(current=>({...current,[active]:index}))} disabled={selected!==undefined}>{choice.label}</button>)}</div>
    {selected!==undefined&&<div className={drill.choices[selected]!.correct?'notice success':'notice'} role="status"><b>{drill.choices[selected]!.correct?'Correct':'Not quite'}.</b> {drill.choices[selected]!.feedback}</div>}
    <div className="actions"><button onClick={()=>setActive(index=>Math.max(0,index-1))} disabled={active===0}>Previous</button><button onClick={()=>setActive(index=>Math.min(SOLO_DRILLS.length-1,index+1))} disabled={active===SOLO_DRILLS.length-1}>Next drill</button><button onClick={()=>{setAnswers({});setActive(0)}}>Reset practice</button></div>
    {finished&&<div className="event"><h3>Practice complete</h3><p>You scored {scoreSoloAnswers(answers)} out of {SOLO_DRILLS.length}. Review the explanations above and retry to reinforce the decision logic.</p></div>}
  </section>;
}
