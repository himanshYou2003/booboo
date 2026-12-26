# Before the first panel

## The question

Would someone pick a favorite companion again if doing so had no effect on winning? BLOOM has a way to ask this cleanly. The board already creates a flower whose history the player can revisit. A companion can give that flower a second meaning. A player might remember the flower that grew legs and found a job long after forgetting the route that produced it.

### What I took from character writing

| Evidence | Creative decision for BLOOM |
|---|---|
| In [MANGA Plus’s interview with Demon Slayer editor Tatsuhiko Katayama](https://mangaplus.shueisha.co.jp/web_pages/234/), he recalls defending a brief act of compassion the creator considered cutting. It told him something specific about the lead. | Give each character a gesture that works before any exposition. Pip lets go of a fleeing flower before its petal tears, even though it sends him headfirst into a can. Keep that panel if the scene gets cut for length. |
| The [official One Piece adaptation profile for Nami](https://www.netflix.com/tudum/articles/one-piece-nami-character-bio?inapp=trueOs) connects one practiced skill with obligation and a dream the character can pursue on her own terms. The [series overview](https://www.netflix.com/tudum/articles/what-is-one-piece) describes the different ambitions within the crew. | Write the private wish first. Iris can take any form. She wants her own name on a playbill. Give her sister a legitimate grievance too. The form-changing power complicates the wish before it helps. |
| In the [official Frieren cast interviews, in Japanese](https://frieren-anime.jp/special/interview/), the performers discuss seemingly incidental time together and gradual changes in what the characters can express. | Spend panels on supper, repairs and waiting. Let the same third spoon at supper mean something funny, then painful, then joyful. A player who skips the text should still see the change. |
| In [a Mob Psycho 100 staff interview](https://honeysanime.com/honeys-anime-interview-setsuo-ito-voice-actor-yuzuru-tachikawa-director-and-yoshimichi-kameda-character-designer-of-mob-psycho-100-from-crunchyroll-expo-2019/), the director discusses ordinary social desires alongside immense power. The lead actor discusses growth becoming visible over time. | Each power has a limit in a relationship. Creation cannot tell Lumi what her daughter wants. Put the resolution in an ordinary action, peeling potatoes together. Show the change afterward through the spoon ladder. |
| [Delicious in Dungeon’s official synopsis](https://www.netflix.com/title/81564899) ties an expedition to the practical problem of feeding the party. | Give magic material consequences. A huge visitor needs a bigger spoon. A city hanging from a safety net needs an engineer before anyone cuts a hole. Use these practical problems for comedy and player choice. |

These are craft observations and interpretations. The shows supply no characters, dialogue, scene layouts, costumes or story worlds to BLOOM.

### What changes when the reader is also a player

[Burgess and Jones in Game Studies](https://gamestudies.org/2001/articles/burgessjones/) examined player discussion of attachments to particular Mass Effect characters. The context includes romance and a self-selecting audience. It offers reasons to investigate perceived personality and relationships, with no guarantee this transfers to a cozy puzzle game. Test whether players remember a preference or mannerism several days later. A high scroll completion rate alone could just mean people wanted to see the end.

[Greg Kasavin’s Hades interview](https://geekdad.com/2019/10/narrative-and-early-access-supergiants-greg-kasavin-discusses-hades-development/) describes learning from early audience reactions as the cast grew. [Supergiant’s GDC session description](https://www.gdcvault.com/play/1026975/Breathing-Life-into-Greek-Myth) illustrates the production scale of a large reactive dialogue library. Start with two explicit outcomes per story and one shared ending. A callback should be easy to see, repeat and verify. Hold off on an exhaustive web of pair relationships.

[WEBTOON CANVAS’s mobile guide](https://tips.clip-studio.com/en-us/articles/4891) recommends giving panels room on a phone. Use one or two at a time and test the long silent reveals on a small screen. Follow W3C guidance on [motion from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions) and [pausing automatic movement](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide). Every reveal works in a stationary transcript too.

### What the current project allows

The local catalog in `frontend/src/content/companions.ts` contains twenty named characters. Market prices and eligibility live in `frontend/src/content/market.ts`. The existing `progress/coins.ts` counts already owned powers across old records. Changing those calculations risks altering past balances. This design leaves that ledger untouched. All proposed magic happens outside the board. The new story text makes no promise of economic benefits.

The saved puzzle record holds a limited route history, with no history of which character witnessed a solve. A callback can reference a real chosen flower, a saved response or an event that actually occurred after this feature ships. Never claim the companion attended an earlier win. The recommended initial reader works with no account, no new solves and no friends online.

### Decision before production

Test printed or static panels of Pip, Peep, Iris and Lumi. Include a starter, a comedy, a theatrical story and a family story. First show each without price or tier. Ask readers which character they would spend another ten minutes with and what they expect that character to do. Reveal the garden echo later. Ask what they remember without showing answer options. Repeat with readers who use large text, reduced motion or screen readers. See whether anyone feels obliged to keep playing to prevent harm. Remove the cue if they do.

A useful failure would be readers remembering only the whale or enormous city. Rewrite the smaller scenes until readers can also explain the sisters’ disagreement or why Fin wanted a bowl. If everyone chooses the expensive character after seeing prices, check whether the free cast still has a specific fantasy worth revisiting. No audience study has been run for this proposal.
