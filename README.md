# Catch the Answer

A sum sits at the top of the sky and four answers fall as stars. Run under the right one
and catch it.

- **Moving:** the arrow keys, or A and D. On a phone, tap where you want to go. Holding
  the down arrow, or S, hurries the stars for a player who already knows.
- **A round** is ten questions and three hearts. A wrong catch costs a heart and the
  question goes on. Letting the right answer reach the ground costs one too.
- **Four things to practice:** adding, subtracting, multiplying and dividing. Each starts small
  at level 1, and a won round opens the next level, where the numbers grow and the stars
  fall faster.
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
- **One round is one run.** It reports the level as started, each question as it falls,
  every catch as a pick and a star that lands as time running out, then the level as passed
  or failed. It finishes `won` or `lost`, with the score and how many were right, wrong
  and missed.
- **It saves when a round is won:** the skill and the next level. So "Continue" picks up
  there, on that computer or another.
- **Stop** ends the session and goes back to "Who is playing?". So does half an hour with
  no key press, click or tap.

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
| `site/js/main.js`      | The screens, and everything said to the arcade                     |

## Run it

```sh
python3 -m http.server -d site 8080
npm test
```

## Release it

Set the version in `site/js/version.js`, merge, then push the same tag. GitHub Actions
checks the two match and publishes `ghcr.io/regal-beagle-dev/catch-the-answer:<tag>`.

```sh
git tag v1.0.0 && git push origin v1.0.0
```
