# Auricular Impalement

> 🚧 **WORK IN PROGRESS** 🚧
> This game is under active development (current build: `v0.12`). Features, controls, and story content are incomplete and may change at any time.

Journey the universe and travel to various planets that each have a mystery to solve.

Auricular Impalement is a browser game written in plain JavaScript and HTML5 Canvas. You fly a ship through space, destroy asteroids, and land on planets. On each planet a story-driven, top-down adventure plays out.

---

## Status

### ✅ Implemented (space portion)

- Start screen with logo: press **Enter** or **tap** to start
- Player ship with thrust, rotation, and friction
- Projectiles
- Asteroids that spawn off-screen at random angles and split into smaller asteroids when hit
- Asteroid speed and spawn count increase as your score goes up
- Planets (Neptune, Venus, Mercury) that drift across the screen
- Scrolling starfield background
- Collision detection between the ship and asteroids, with a **Game Over** screen
- Score display
- Mobile touch controls: fire button and analog 360° joystick

### 🛠️ Planned

- Landing on planets and entering planet levels
- **Agni**, the first planet: a top-down adventure with NPC dialogue, exploration, and combat
- Artifacts to find
- Full point system (see below)
- Restart without refreshing the page

---

## How to Play

### Keyboard

| Key       | Action         |
| --------- | -------------- |
| `Enter`   | Start game     |
| `↑`       | Thrust forward |
| `←` / `→` | Rotate ship    |
| `Space`   | Fire           |

### Touch

| Input                        | Action                                                         |
| ---------------------------- | -------------------------------------------------------------- |
| Tap anywhere                 | Start game                                                     |
| Tap left half of screen      | Fire                                                           |
| Drag on right half of screen | Joystick: aim and thrust (thrust scales with how far you drag) |

After a Game Over, refresh the page to play again.

---

## Scoring

**Current (asteroids):**

| Asteroid size | Points |
| ------------- | ------ |
| Large         | 50     |
| Medium        | 100    |
| Small         | 200    |

**Planned:**

| Action            | Points |
| ----------------- | ------ |
| Complete a planet | 100    |
| Find an artifact  | 500    |

---

## Running Locally

The game has no build step and no dependencies. Serve the project folder with any static web server and open it in a browser.

```bash
# Example using Node
npx http-server -p 8080

# or using Python
python -m http.server 8080
```

Then open <http://localhost:8080>.

VS Code users can use the included `.vscode/launch.json` ("Launch Chrome against localhost") once a server is running on port 8080.

---

## Project Structure

```
├── index.html        # Canvas and script includes
├── style.css         # Full-screen canvas styling
├── js/
│   ├── index.js      # Game loop, player, projectiles, asteroids, input, scoring
│   └── planet.js     # Planet class, planet configs, and spawning
└── images/           # Ship, asteroid, planet, and logo sprites
```

---

## Design Notes: Planet Agni (Planned)

Agni is ruled by **Agnus** and "held captive by ignorance." You have to talk your way into the castle and defeat Agnus.

### Locations

- **Village**
- **Castle**

### Characters

| Type            | Characters                                      |
| --------------- | ----------------------------------------------- |
| NPCs (talk)     | Villager 1, Villager 2, Ogion, Guard 1, Guard 2 |
| Enemies (fight) | Soldiers, Agnus                                 |

### Order of Events

1. Talk to the villagers
2. Talk to Ogion
3. Talk to the guards
4. Enter the castle
5. Fight the soldiers
6. Fight Agnus

### Dialogue Logic (summary)

- **Villagers** greet you with "Long live Agnus." Some dialogue choices end the game. Villager 2 points you to **Ogion**.
- **Ogion** despises Agnus. He tells you to visit the castle, compliment the guard, and insult Agnus.
- **Guards**: what happens depends on whether you have talked to Ogion.
  - _Talked to Ogion:_ compliment the guard's armor and the castle gates open.
  - _Didn't talk to Ogion:_ "You do not belong here. Leave at once."
  - Some dialogue choices end the game.

---
