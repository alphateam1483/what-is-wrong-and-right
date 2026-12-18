# Whose Right Is Right?

A moral-dilemma game. Read 15 short comic stories across three levels, answer Yes or No, and find out which of four judges (a robot calculator, a strict police officer, a philosopher and a gossiping uncle) thinks like you.

Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Run locally
    python3 -m https://what-is-wrong-and-right.vercel.app/
then open https://what-is-wrong-and-right.vercel.app/

## Structure
    index.html      the complete game (self-contained build, this is what gets deployed)
    game.js, stories.js, style.css   separate source files of the game (not loaded by index.html)
    assets/         original images, music and sounds
    CREDITS.md      asset credits and licences

## Deploy on Vercel
Import the GitHub repo. Framework preset: **Other**. Leave build command and output directory empty.

See CREDITS.md before publishing: some assets still need author and licence info.
