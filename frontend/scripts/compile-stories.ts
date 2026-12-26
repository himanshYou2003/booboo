// From frontend run node --import tsx scripts/compile-stories.ts after editing the manuscripts.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { companions, type CompanionId } from "../src/content/companions";

const volumes = [
  "01-small-wonders",
  "02-weather-and-dreams",
  "03-far-shores",
  "04-two-mythics",
];
const root = join(__dirname, "..");
type Pair = [string, string];
type Panel = {
  text: string;
  kind: "caption" | "speech" | "choice" | "letter";
  deferred?: boolean;
  options?: Pair;
  branch?: number;
};

// Short, standalone versions of the garden scenes, in the order of the replies.
const memories: Record<CompanionId, Pair> = {
  pip: [
    "A daisy walks backward along your painted footprints, just for fun.",
    "A daisy rings both bells. Pip answers with a spoon against his watering can.",
  ],
  mushroom: [
    "Dot saves you a seat beneath her cape at the matinee.",
    "Your thimble loudspeaker reads “Voice of the North Stair.”",
  ],
  acorn: [
    "Oak keeps a length of knotted rope beside your seat.",
    "Oak saves you the corner slice of a very fine pie.",
  ],
  cactus: [
    "Mice sled down your sand ridge on dry leaves.",
    "The mice play a rattling game of chase through your cups.",
  ],
  peach: [
    "Peach calls you her favorite hinge and offers a turning lesson.",
    "Peach leaves a soft cushion embroidered with the outline of your coat.",
  ],
  bunny: [
    "A pear drops down the kitchen chute into your bowl. Mochi saves you a bun.",
    "Passing fish cast golden shadows across your plate. Mochi saves you a bun.",
  ],
  frog: [
    "Three drops land in your palm. In the pause Hop whispers, “That’s your bit.”",
    "Two shells peek through Hop’s leaf window. “She’s trying a cartwheel!”",
  ],
  duck: [
    "Sunny’s route winds along the garden wall in chalk. You get the next turn.",
    "Through a lacy pancake you spy a duck in a crash helmet waving from the stove.",
  ],
  chick: [
    "A reading nook has a new sign. FIVE MORE MINUTES. Renewable forever.",
    "Peep starts a cooking club. The fifth head is negotiating with the carrots.",
  ],
  cat: [
    "Miso leaves a lemon with two painted whiskers on your chair.",
    "Miso keeps a spare fork in his hat. “The end with more crust is yours.”",
  ],
  fox: [
    "Ember makes a hammock for your glowing flower out of the apron pocket.",
    "Ember grows twin flowers, one for each of your ears.",
  ],
  bear: [
    "The train stops at Number Zero. “Everybody home, please.” “You too, conductor.”",
    "Every Thursday Maple adds a new mustache to the mouse’s portrait.",
  ],
  turtle: [
    "Kit fixes two cabbage paddles to the garden bench. Try the sharp turn!",
    "A pair of trousers flies above the bench. Kit checks the pockets for biscuits.",
  ],
  bee: [
    "The bells sneeze on Tuesdays. Buzz says “Bless us” before they start.",
    "The bells unfold a tiny white cloth. Buzz sets out three plates for cake.",
  ],
  ladybug: [
    "Your potato stamp waits on the seat. Ruby’s duck needs its license renewed.",
    "Lift the blue handkerchief and Ruby’s duck politely invites you to dinner.",
  ],
  panda: [
    "A paper boat crosses the model moat when Bao is ready for company.",
    "A tiny gold tooth swings open on the gatepost when Bao wants a visitor.",
  ],
  otter: [
    "Silver spoons swim in your watering can. River knows which one likes sweet tea.",
    "Sunlight blinks twice across the breakfast table. River blinks back.",
  ],
  owl: [
    "Ring the gate bell and the spirit baker holds a hot loaf up to the glass.",
    "Each dusk a new question appears in chalk. “Gardener, do you play chess?”",
  ],
  butterfly: [
    "A wave practices ankle rolls in the watering dish. Iris offers to trade shapes.",
    "A false mustache flutters on the weather vane. Iris offers to trade shapes.",
  ],
  axolotl: [
    "Turn the brass wheel by the well. Fin sends a tap marked COLD.",
    "Fin’s letter jar holds a drawing of you with far too many fingers.",
  ],
};

// Volume I embeds the replies in a single paragraph. Separate the two beats so
// only the chosen action appears. New beats bridge choices without a written reaction.
const firstReactions: Partial<Record<CompanionId, Pair>> = {
  pip: [
    "Cress puts one muddy foot on the wet paint. “Like that?”",
    "Cress tests the first bell with her nose. All eleven sisters answer.",
  ],
  mushroom: [
    "She holds your hand inside the cape where nobody can see.",
    "You announce the first ever public descent of the north stair. Dot nearly falls down it laughing.",
  ],
  acorn: [
    "Win remembers pulling against the rope when her legs gave out.",
    "The baker remembers the pie floating under the table, right past a little brown paw tying a line to the leg.",
  ],
  cactus: [
    "Spike smooths the top of your ridge with the back of an invitation.",
    "Spike peers through the cups. His voice comes out the other end, twice as big.",
  ],
  peach: [
    "Together, you discover that two people can turn a corner if one agrees to be the hinge.",
    "Peach discovers that a good way to stop is to bury her whole face in your coat.",
  ],
  bunny: [
    "The key turns. A pear drops straight into Mochi’s paws.",
    "The key turns. Fish shadows flicker over Mochi’s ears.",
  ],
};

function clean(text: string) {
  return text.replace(/\*/g, "").trim();
}

function panelsFor(lines: string[], id: CompanionId): Panel[] {
  const panels: Panel[] = [];
  function add(text: string, branch?: number) {
    // Preserve the speaker tags and quotations together. Split long captions
    // between sentences, never in the middle of a word or a quotation.
    const sentences = clean(text).split(/(?<=[.!?]) (?=[A-Z“])/u);
    let excerpt = "";
    function flush() {
      if (!excerpt) return;
      panels.push({
        kind: excerpt.startsWith("“") ? "speech" : "caption",
        text: excerpt,
        ...(branch === undefined ? {} : { branch }),
      });
      excerpt = "";
    }
    for (const sentence of sentences) {
      if (
        excerpt &&
        excerpt.length + sentence.length > 160 &&
        !/“[^”]*$/.test(excerpt)
      )
        flush();
      excerpt += (excerpt ? " " : "") + sentence;
    }
    flush();
  }
  function choice(text: string, options: Pair, reactions: Pair) {
    panels.push({ kind: "choice", text, options });
    reactions.forEach((reaction, i) => add(reaction, i));
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const small = line.match(
      /^\*(.+) Choose \*\*(.+)\*\* or \*\*(.+)\*\*\.\*$/,
    );
    if (small) {
      const reactions = firstReactions[id];
      if (!reactions) throw Error("Missing reaction for " + id);
      choice(small[1], [small[2], small[3]], reactions);
      continue;
    }
    if (line === "**Choose a reply**" || line === "**Your reply**") {
      function reply() {
        const match = lines[++i]?.match(
          /^- (?:\*\*[^“]+?\*\* )?(?:\*\*)?“(.+?)”(?:\*\*)? (.+)$/,
        );
        if (!match) throw Error("Invalid reply in " + id);
        return match;
      }
      const a = reply(),
        b = reply();
      choice("What do you say?", [a[1], b[1]], [a[2], b[2]]);
      continue;
    }
    const mythic = line.match(/^\*(Choose .+?) “(.+?)” or “(.+?)”\*$/);
    if (mythic) {
      choice(mythic[1], [mythic[2], mythic[3]], [lines[++i], lines[++i]]);
      continue;
    }
    if (line.startsWith("*If you leave the decision for later, ")) {
      panels.push({
        kind: "caption",
        deferred: true,
        text: clean(line).replace(
          "If you leave the decision for later, the",
          "The",
        ),
      });
      continue;
    }
    if (id === "axolotl" && clean(line) === "Dear Mum,") {
      panels.push({
        kind: "letter",
        text: lines
          .slice(i, i + 3)
          .map(clean)
          .join("\n\n"),
      });
      i += 2;
      continue;
    }
    // Standalone garden notes, plus prose already adapted above.
    if (
      /^\*(On a later|When you return|On your next winter|On a return visit|After the door)/.test(
        line,
      ) ||
      /^(On the first path|Win remembers pulling|Together, you discover)/.test(
        line,
      )
    )
      continue;
    // Consecutive A/B endings in volumes II and III.
    if (/^(If you |With \*\*)/.test(line)) {
      for (const branch of [0, 1]) {
        const outcome = clean(lines[i + branch]).match(
          /^(?:If you |With ).+?, (.+)$/,
        );
        if (!outcome) throw Error("Expected paired outcomes for " + id);
        const words = outcome[1]
          .replace(/^its curling line/, "Your route")
          .replace(/^its new final stop/, "The train’s new final stop")
          .replace(/^his mother takes it off/, "His mother takes off the apron")
          .replace(
            /^it hangs by the garden gate/,
            "Your bell hangs by the garden gate",
          )
          .replace(/^a tiny pair flies/, "A tiny pair of trousers flies");
        add(words[0].toUpperCase() + words.slice(1), branch);
      }
      i++;
      if (id === "owl") add(lines[++i], 1);
      continue;
    }
    if (
      line.includes(". If you chose backstage") ||
      line.includes(". If you stayed near") ||
      line.includes(". With **the moat**")
    ) {
      const [common, a, b] = clean(line).split(
        / (?=If you |With the (?:moat|teeth),)/,
      );
      add(common);
      for (const [branch, conditional] of [a, b].entries()) {
        const outcome = conditional.split(", ").slice(1).join(", ");
        add(
          outcome[0].toUpperCase() +
            outcome.slice(1).replace(" You reach for the ash.", ""),
          branch,
        );
      }
      if (id === "fox") add("You reach for the ash.");
      continue;
    }
    add(
      line
        .replace("Last silent panel. ", "")
        .replace(
          "For one panel the only light on the street is a small speech bubble near the pavement.",
          "A tiny voice breaks the darkness near the pavement.",
        )
        .replace("In a single dark panel,", "In the darkness,")
        .replace("around the edges of the panel", "in the air around them")
        .replace("appears in the margin of the page", "appears in the air")
        .replace("For a whole page, whales", "Whales"),
    );
  }
  return panels;
}

export function compileStories() {
  const books = volumes.flatMap((volume) => {
    const manuscript = readFileSync(
      join(root, "docs/companion-design", volume + ".md"),
      "utf8",
    ).replace(/\r/g, "");
    return manuscript
      .split(/^## /m)
      .slice(1)
      .map((section) => {
        const [header, ...scenes] = section.split(/^### /m);
        const [name, title] = header.split("\n")[0].split(/ [•·] /);
        const companion = companions.find((c) => c.name === name);
        if (!companion || !title) throw Error("Unknown story " + header);
        const id = companion.id;
        const chapters = scenes.map((scene, i) => {
          const [heading, ...lines] = scene.trim().split(/\n+/);
          const match = heading.match(/^(\d+)(?:\. | · )(.+)$/);
          if (!match || +match[1] !== i + 1)
            throw Error("Bad chapter " + heading);
          return { title: match[2], panels: panelsFor(lines, id) };
        });
        if (
          chapters.flatMap((c) => c.panels).filter((p) => p.kind === "choice")
            .length !== 1
        )
          throw Error("Expected one choice in " + name);
        return { id, title, chapters, memories: memories[id] };
      });
  });
  if (
    books.length !== companions.length ||
    books.some((book, i) => book.id !== companions[i].id)
  )
    throw Error("Story shelf and companion catalog differ");
  return books;
}

if (require.main === module) {
  const books = compileStories();
  const out = join(root, "src/features/stories");
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "books.json"), JSON.stringify(books, null, 2) + "\n");
}
