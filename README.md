# Guest List

**[Play Guest List](https://katherinebernstein.github.io/guest-list/)**

One club, one secret rule, four decisions. A new word puzzle opens at local midnight.

[![Guest List opening screen with the cat at the door and six word clues](preview.png)](https://katherinebernstein.github.io/guest-list/)

## How to play

Compare the words the cat admitted with the ones it turned away. Test your own words to work out the rule. You can even invent a word, as long as it uses 1–16 letters from A to Z.

When you're ready, sort four new words. You can change your mind until you submit. Get all four right to win. The fewer words you tested, the better. Sharing your result keeps the words and rule secret.

Use the calendar menu for practice rounds. Practice doesn't change your daily streak. Your browser saves your words and progress locally.

## How the puzzles work

The game rotates through 36 rules. After the first rotation it remixes the opening examples, checking that only one rule fits. Each date starts with the same final four for everyone. If you already tested one of those words, the game picks a replacement.

## Run locally

Open the [built page](docs/index.html) in your browser. To change the game, use Node.js and pnpm in the repository root.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm test
pnpm build
```

GitHub Pages serves the docs folder on the main branch. Commit the rebuilt page along with source changes.

## Credits

The club backdrop was generated with OpenAI's image generator. The cat and decorations use original SVG artwork. The game includes [Limelight](docs/limelight-license.txt), [DM Sans](docs/dm-sans-license.txt), and [Zod](docs/zod-license.txt).
