# Catch the Answer

A sum sits at the top of the sky and four answers fall as stars. Run under the right one
and catch it.

- **Moving:** the arrow keys, or A and D, and the up arrow or W to jump for a star that
  is still high. On a phone, tap where you want to go.
- **For a player who already knows:** the space bar brings down the star above them, and
  tapping a star runs under it and brings it down. Holding the down arrow, or S, hurries
  every star. A star that was sent for only rushes while the player is under it, so it
  never lands before they get there.
- **Settings**, on every screen: stars that fall slow, normal or fast, kept on that
  computer, and how to play. Fast is twice as fast as normal, and a change is felt at
  once, by the stars already falling.
- **"Back to the arcade"** is under every screen, the menu included.
- **A grown-up can choose the speed for everyone**, one thing to practice at a time, on
  the arcade's page for grown-ups. Where they have, that is the speed, whatever a player
  set, and Settings says so.
- **A round** is ten questions and three hearts. A wrong catch costs a heart and the
  question goes on. Letting the right answer reach the ground costs one too.
- **Four things to practice:** adding, subtracting, multiplying and dividing. A won round
  opens the next level, where the stars fall faster.
- **Everything is on one screen while playing:** the question, the sky, and Settings, Stop
  and the way back under it. On a short screen the line that says how to play makes room.
- **The wrong answers are real mistakes:** one more or one less, the next number in the
  times table, the sum where the product was asked for. So what a player catches by
  mistake says what they are mixing up.

## In the arcade

At `/play/catch-the-answer/` it loads the arcade's script, `jamma`, from `/jamma.js`, and
uses it the way [the arcade's contract](https://github.com/regal-beagle-dev/arcade/blob/main/docs/api.md)
tells every game to:

- It opens on **"Who is playing?"**, with each player drawn beside their name, and picking
  one starts a session. Then it offers **Start new**, and **Continue** when that player has
  a save.
- **The player on the ground is the player's own avatar**, from `jamma.avatarUrl`.
- **The arcade says what is asked.** The game asks `jamma.math()` for the facts whoever is
  playing practices, as a grown-up set them: it offers only the skills that are on for
  them, and every question comes from `math.ask`. So the numbers are the player's own, and
  a level only makes the stars faster. An arcade without it, and anywhere outside the
  arcade, leaves the game asking its own questions, which grow with the level as before.
- **A fast answer can pay more.** Each question says how long its stars take to fall, as
  `seconds`, and the arcade pays a bonus by the seconds that were left.
- **It follows how a grown-up says a kid is asked.** With the clock off for a player the
  stars always fall at the slowest pace and no time is given. A question is read aloud
  for a player who has that on, and counting shows dots to count.
- **One round is one run.** It reports the level as started, each question as it falls,
  every catch as a pick and a star that lands as time running out, then the level as passed
  or failed. It finishes `won` or `lost`, with the score and how many were right, wrong
  and missed.
- **Winning a level awards the star glasses**, with `run.award`, before the run finishes.
  The arcade shows the card, and the dressing room says where they are won, from
  `arcade.json`.
- **It saves when a round is won:** the skill and the next level. So "Continue" picks up
  there, on that computer or another.
- **Stop** ends the session and goes back to "Who is playing?". So does half an hour with
  no key press, click or tap.
- **It says what a grown-up can adjust**, in `arcade.json`: how fast the stars fall for
  adding, subtracting, multiplying and dividing, each "player's choice" until someone
  picks slow, normal or fast. It asks `jamma.settings()` as each round starts and never
  waits for the answer, so a change is there from the next star. Settings links to
  `/grown-ups#catch-the-answer`, the arcade's page for it.
- **It is light or dark with the rest of the arcade.** `jamma` puts the choice made on the
  lobby's shelf on the page, and the style sheet follows it, or the device when nobody has
  chosen. The sky itself stays night.

Anywhere else there is no `/jamma.js`. The game then skips the menu and plays as before,
with a basket doing the catching, nobody playing and nothing recorded.

The image serves every file with `Cache-Control: no-cache`, so a browser checks before it
reuses one and a new release reaches everyone the next time they open the game.

## What is where

| Path                   | What it is                                                         |
| ---------------------- | ------------------------------------------------------------------ |
| `site/js/questions.js` | The questions at each level, and the wrong answers beside them     |
| `site/js/round.js`     | The rules of a round: hearts, score, and when it is won or lost    |
| `site/js/sky.js`       | What moves: the falling stars, the player, and what counts a catch |
| `site/js/progress.js`  | Reading a save back                                                |
| `site/js/settings.js`  | How fast the stars fall: a player's choice, or a grown-up's        |
| `site/js/main.js`      | The screens, and everything said to the arcade                     |

## Run it

```sh
python3 -m http.server -d site 8080
npm test
```

## Release it

Merging to `main` is the release. Set the version in `site/js/version.js` in the pull
request that should ship. When `main` gets a version that has no tag yet, GitHub Actions
publishes `ghcr.io/regal-beagle-dev/catch-the-answer:<version>` and tags the commit it
built. A merge that leaves the version alone publishes nothing.
