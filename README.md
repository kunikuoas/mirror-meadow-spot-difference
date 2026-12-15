# mirror-meadow-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kunikuoas/mirror-meadow-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kunikuoas/mirror-meadow-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Mirror Meadow is a complete spot-the-difference game: three hand-drawn scenes (a meadow cottage, a harbour at dusk and a lantern-lit market lane), each shown as two near-identical pictures side by side with 7, 8 and 9 differences to find. Click either picture (or steer the crosshair with the arrow keys and press Enter); found differences are ringed in gold on both pictures with a counter of how many remain, wrong clicks cost points, three pulsing hints per scene, combo scoring, a timer, original WebAudio chimes and a best score kept locally. It plays offline from static files with no network request.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=b859pkb6&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
