# spot-the-difference-game

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/muzi075507/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/muzi075507/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Double Take** — a spot-the-difference game with six hand-built scenes (Sunny Garden, Harbour at Dusk, Midnight City, Deep Forest, Outer Space, Winter Village), every picture drawn live on canvas, no image assets.

- Two panels: the original and a copy with quiet lies — props recoloured, vanished, moved or resized
- 3 difficulties (5 / 7 / 10 differences), countdown timer, wrong clicks cost 5 seconds
- Streak multiplier scoring, time bonus, 3 pulsing hints per level
- Seeded scene generation: every restart reshuffles the lies, levels progress through all six scenes
- WebAudio feedback, found-spots ringed on both pictures, missed spots revealed at time-up

## Run it

```sh
python3 -m http.server --directory game
# then open http://localhost:8000
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=muzi075507&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
