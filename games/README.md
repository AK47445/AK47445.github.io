# Arcade

Browser games on one page, switchable with a tap. Live at **[ayank.org/games](https://ayank.org/games/)**.

| Game | File | |
|---|---|---|
| Snake | `snake.js` | Classic snake |
| Glowbug | `glowbug.js` | My own maze chase: a firefly dodges shades |
| Hoops | `hoops.js` | A 60-second basketball shootout with ball physics |
| Chess | `chess.js`, `chess-engine.js` | Play an AI at Easy, Medium or Hard |
| Brick Break | `bricks.js` | Paddle and bricks |
| Mines | `mines.js` | Minesweeper |
| Four in a Row | `four.js` | Against the computer |
| Doubles | `doubles.js` | A 2048-style tile game |

Shared pieces: `core.js` (helpers every game uses, like saved scores and theme colors), `games.js` (the game list: turn games on or off, reorder or rename tabs), `app.js` (builds the tabs and runs one game at a time) and `style.css`.

## The chess engine

`chess-engine.js` is written from scratch. It handles:

- legal move generation, including castling, en passant and promotion
- checkmate, stalemate, threefold repetition, the 50-move rule and insufficient material
- SAN move notation

The AI is a negamax search with alpha-beta pruning. **Easy** looks 1 move ahead with a lot of randomness. **Medium** looks 2 moves ahead with a quiescence search, so it doesn't blunder in the middle of a capture sequence. **Hard** looks 3 moves ahead with no randomness. Move generation was checked against standard test positions.

Every game works with a keyboard or touch, and best scores are saved in the browser.
