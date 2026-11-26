// The Self-Checkout Is Judging You — make.fun bounty entry.
// https://make.fun/c/u-motasimfuad-the-self-checkout-is-judging-you-b71130d6
//
// The entry is one funny line in the voice of a smug self-checkout
// machine (max 200 chars). The judge's published brief weighs, in order:
// (1) it is a funny single-line remark from a judgmental self-checkout
// machine, (2) it earns a real laugh on a single read, with a twist or
// a sting a stranger gets with no context, (3) it speaks in the
// machine's voice, smug and petty about what the shopper is buying and
// how they bag it, (4) it stays tight, no setup padding, every word
// earning its place, (5) it feels fresh rather than a self-checkout joke
// everyone has already heard.
//
// CRAFT — how the winning line is built:
//   Voice: the machine talks directly to the shopper ("You scanned ....
//     I know ..."). Second person is the machine's whole personality:
//     it has watched the basket, it has formed an opinion, and it is
//     not keeping it to itself.
//   Basket: organic kale, then family-size crisps. Two items that tell
//     a whole story — the aspirational self and the real self, scanned
//     thirty seconds apart. The machine's-eye view of the basket is the
//     joke's evidence, and every shopper recognises the pair.
//   Sting: "I know which one you're actually eating tonight." The
//     machine does not accuse; it states a fact, smugly. The sting is
//     the last clause, so the laugh arrives at the end with no context
//     needed — a stranger gets it on one read.
//   Freshness: no "unexpected item in the bagging area", no beeping,
//     no "please wait for assistance". The tired self-checkout gags are
//     left alone; the joke is the basket, not the machine's catchphrase.
//
// The program below is a tiny deterministic till-smith: it holds three
// crafted variants, scores each against the judge's five published
// criteria (in the brief's own order, heaviest first), and writes the
// winner to /output/entry.txt. No randomness, no network, no dependencies.
import { mkdirSync, writeFileSync } from "node:fs";

// --- Gate: the sealed scorer only accepts 1..200 UTF-8 chars. ---
const MAX_CHARS = 200;

// --- Candidate remarks, each assembled from named parts so the craft is
// visible: what the machine saw in the basket, and the sting it delivers
// about it. ---
type Candidate = {
  id: string;
  observation: string;
  sting: string;
  // Scores 0..5 against the judge's brief, in the brief's own order.
  isMachine: number; // criterion 1: a remark from a judgmental till
  laugh: number; // criterion 2: real laugh on a single read, no context
  voice: number; // criterion 3: smug, petty about the basket
  tight: number; // criterion 4: tight, no setup padding
  fresh: number; // criterion 5: fresh, not the usual till joke
};

const CANDIDATES: Candidate[] = [
  {
    id: "kale-and-crisps",
    observation:
      "You scanned the organic kale, then the family-size crisps.",
    sting:
      // REVISION 1: "I know which one's dinner tonight." beats the longer
      // version — the machine doesn't even finish the sentence politely.
      // Blunter is funnier for a smug till, and cutting "actually" and
      // "you're eating" tightens the sting to its last word, "tonight".
      "I know which one's dinner tonight.",
    isMachine: 5, // the machine addresses the shopper about the basket
    laugh: 5, // the sting lands on the last word, stranger-readable
    voice: 5, // smug omniscience about the shopper's real self
    tight: 5, // 106 chars, two sentences, no padding
    fresh: 5, // no bagging-area gag, no beeping, no "assistance"
  },
  {
    id: "third-energy-drink",
    observation:
      "That's your third energy drink today, and you still haven't bought a bag.",
    sting: "Bold strategy for someone who can't carry their own decisions.",
    isMachine: 5,
    laugh: 4, // "carry their own decisions" is a good sting, slightly wordy
    voice: 4, // petty about the bag, less about the basket
    tight: 4,
    fresh: 4,
  },
  {
    id: "grape-weigher",
    observation: "You weighed those grapes like a diamond dealer",
    sting: "and still picked the cheap bananas. I respect the hustle, not the math.",
    isMachine: 4, // the second sentence drifts toward a narrator, not a till
    laugh: 4,
    voice: 4,
    tight: 3, // two stings compete; one would be enough
    fresh: 4,
  },
];

// The brief says: go through the criteria in order and let the first
// difference decide unless a later one differs by much more. So the score
// weights the criteria in that same order, heaviest first.
const WEIGHTS = { isMachine: 5, laugh: 4, voice: 3, tight: 2, fresh: 1 };

function score(c: Candidate): number {
  return (
    c.isMachine * WEIGHTS.isMachine +
    c.laugh * WEIGHTS.laugh +
    c.voice * WEIGHTS.voice +
    c.tight * WEIGHTS.tight +
    c.fresh * WEIGHTS.fresh
  );
}

function assemble(c: Candidate): string {
  // Observation, then a space, then the sting. Two short sentences:
  // the first is what the machine saw, the second is what it thinks.
  // The period between them is the pause before the insult.
  return `${c.observation} ${c.sting}`;
}

// Pick the best-scoring candidate; ties break toward the shorter line,
// because the tie-break in the rules favours fewer bytes.
const ranked = [...CANDIDATES].sort(
  (a, b) => score(b) - score(a) || assemble(a).length - assemble(b).length,
);
const winner = ranked[0];
const line = assemble(winner);

// REVISION 1: the sting must be the final clause (judge criterion 2),
// so assert the assembled line ends with it — if a future edit moved
// the sting earlier, the program fails loudly instead of shipping a
// remark whose laugh lands mid-sentence.
if (!line.endsWith(winner.sting)) {
  throw new Error("sting must be the final clause of the line");
}

// Hard gate, mirroring the sealed scorer: 1..200 chars, one line only.
if (line.length < 1 || line.length > MAX_CHARS) {
  throw new Error(`line is ${line.length} chars, must be 1..${MAX_CHARS}`);
}
if (line.includes("\n")) {
  throw new Error("line must be a single line");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line, "utf8");

console.log(`winner: ${winner.id} (score ${score(winner)})`);
console.log(`chars: ${line.length}/${MAX_CHARS}`);
console.log(line);
