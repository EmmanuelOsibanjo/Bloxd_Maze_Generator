# Bloxd Maze Blueprint Generator

A browser-based tool that generates, edits and exports maze blueprints for [Bloxd.io](https://bloxd.io). Pick a size, generate a maze, tweak it block by block, then export it as a plan to build from.

**Jump to:** [Features](#features) · [Run it locally](#run-it-locally) · [Settings](#settings) · [How the maze is generated](#how-the-maze-is-generated) · [Exports](#exports) · [Code architecture](#code-architecture) · [Roadmap](#roadmap)

---

## About the project

I created this project over the summer while playing [Bloxd.io](https://bloxd.io) to help a friend design a 9-chunk maze for players in Survival Lobby 6 to explore.

The website generates customisable maze blueprints with adjustable dimensions, a central chamber, directional entrances, and export options for PNG images and text grids.

I originally made it during the summer but forgot to upload it to GitHub, so I'm finally adding it to the repository now.

It's a single-page site with no frameworks and no libraries, just HTML, CSS and JavaScript. The code is split into small classes that each do one job, so it's easy to read and to extend.

**About the name:** OG__DEATH__OG is my Bloxd.io character name, which is why it appears in the page header.

## Features

- **Configurable size:** mazes from 15 x 15 up to 401 x 401 blocks
- **Adjustable pathway width:** corridors from 1 to 8 blocks wide
- **Hollow central chamber:** pick its width and height, and the maze grows outwards from it
- **Four entrances:** one on each side (north, east, south, west), opened through the outer wall
- **Corridor style slider:** from short, twisty, branch-heavy mazes to long winding corridors
- **Shortcuts slider:** opens extra walls so there's more than one route
- **Edit mode:** click any block to flip it between solid and empty, so a generated maze is a starting point and not a final answer
- **Coordinate rulers and hover readout:** point at any block to see its row, column and type
- **Live stats and legend:** outer size, pathway width, chamber size and open block count
- **Two exports:** a PNG image and a plain-text grid

## Run it locally

The app uses JavaScript ES modules, and browsers block those when a page is opened straight from disk (`file://`). Run it through a local server instead.

**Option 1: VS Code Live Server**
1. Open the project folder in Visual Studio Code.
2. Right-click `src/MazeGenerator/MazeGenerator.html` and choose **Open with Live Server**.

**Option 2: Python**
```bash
# from the project root
python3 -m http.server 8000
```
Then open `http://localhost:8000/src/MazeGenerator/MazeGenerator.html`.

If the page is blank, open the browser's developer console and check for errors. The usual cause is a wrong relative path to the JavaScript module.

## Settings

| Setting | Range | What it does |
|---|---|---|
| Outer maze size (width, height) | 15 to 401 | The overall size of the blueprint in blocks |
| Pathway width | 1 to 8 | How many blocks wide each corridor is |
| Central chamber (width, height) | 3 or more | The hollow room in the middle, kept inside the maze with a margin around it |
| Corridor style | 0 to 100 | Low values give dense mazes full of junctions and dead ends. High values give long corridors with few junctions |
| Shortcuts | 0 to 50 | The percentage of the maze's remaining walls that get opened as extra routes |
| Block size on screen | 2 to 30 | Zoom for the canvas only. It doesn't change the maze |

The corridor style slider also shows a label: **Nightmare** (0 to 15), **Brutal** (16 to 40), **Hellish** (41 to 70) and **Classic** (71 to 100).

**Good to know:** the outer size snaps to fit the maze's cell grid. Each cell plus its wall is `pathWidth + 1` blocks wide, so asking for 60 x 60 with a pathway width of 3 gives 57 x 57. The size boxes update to show what was actually generated.

### What the sliders do in practice

- **Corridor style 0:** dense, twisty mazes with lots of short branches, junctions and dead ends.
- **Corridor style 100:** long winding corridors with far fewer junctions.
- **Shortcuts 0:** exactly one route between any two points (at a pathway width of 1).
- **Shortcuts 30:** lots of extra openings between corridors, so there are many alternate routes.
- **Pathway width 3 with an 11 x 11 chamber:** the same 61 x 61 size gives thick, 3-block-wide corridors and a much bigger room in the middle.

## Editing

Turn on **Edit blocks** and click any block to flip it between solid and empty. Hovering shows the block's coordinates and what it is (solid block, empty pathway or central chamber). The chamber is protected, so clicking inside it does nothing. Edits show up in the stats and in both exports.

## How the maze is generated

Generation lives in `MazeBuilder` and uses a **Growing Tree algorithm**.

1. **Work out the grid.** Clamp the pathway width, then work out how many cells fit across and down (at least 3 each way) and snap the outer size to match.
2. **Place the chamber.** Centre it, and clamp its size so it always leaves room around it.
3. **Open every cell and the chamber.** Everything starts as solid wall, with each cell and the chamber carved out.
4. **Build a graph.** Each cell is a node, and each wall between two neighbouring cells is a possible connection. Every cell that falls inside the chamber is merged into a single node called `ROOM`.
5. **Grow the maze from `ROOM`.** Keep a list of active nodes. On each step, take the newest node with a probability equal to the corridor style value, or a random active node otherwise. Open the wall to one of its unvisited neighbours and add that neighbour to the list. When a node has no unvisited neighbours left, drop it from the list.
6. **Add shortcuts.** Collect the walls that are still closed, shuffle them, and open the percentage set by the shortcuts slider.
7. **Cut the entrances.** Open the middle cell of each side through the outer wall, as wide as the pathway.

The corridor style slider works because always picking the newest node gives long winding corridors, while picking a random one gives lots of short branches. Mixing the two with a percentage lets one slider cover everything in between.

### What you can rely on

In testing across pathway widths from 1 to 8, corridor styles from 0 to 100 and sizes up to 401 x 401, every maze was fully connected, with all four entrances open and the chamber fully hollow. With the default pathway width of 1 and shortcuts at 0, the maze is a perfect maze: exactly one route between any two points, with no loops. With wider pathways, the chamber is carved at its exact size, so when it doesn't line up with the cell grid it can open a few extra routes.

## Exports

**Save as image** downloads a PNG of the canvas, named like `cindermaze_61x61.png`.

**Save as text grid** downloads a plain-text version, named like `cindermaze_61x61.txt`. It uses `#` for solid blocks, `.` for empty ones, `O` for the chamber and `N`, `E`, `S`, `W` for the entrances. This is a real 25 x 25 export:

```text
# CINDERMAZE blueprint
# Size: 25 x 25
# # = solid, . = empty, O = chamber, N/E/S/W = entrance

#############N###########
#.#...........#.......#.#
#.#.#.#####.###.###.###.#
#...#.#...#.......#.....#
#.###.###.#######.#######
#...#...#.#.#...#.#...#.#
#######.#.#.#.#####.#.#.#
#...#.....#.#.......#...#
#.#######.#.#.#######.###
#.#...#...#.....#...#.#.#
#.#.#.###.OOOOO.#.#.###.#
#.#.#.....OOOOO...#.#...#
#.#.#.###.OOOOO######.#.#
W...#.#.#.OOOOO.#.....#.E
#######.#.OOOOO####.#####
#.........#.#.....#.....#
#.#######.#.#########.###
#.#...#...#.......#.....#
#####.###.#.#.#.#.#.###.#
#.........#.#.#.#.....#.#
#.#.#######.#.###.#.#####
#.#...#...#.#...#.#.....#
#.#####.#.#####.#####.#.#
#.#.....#.......#.....#.#
#############S###########
```

Each character is one block, so you can read the grid row by row while you build.

## Code architecture

The JavaScript is object-oriented and split into ES modules. Each class has one job, so changing how a maze looks doesn't touch how it's built.

| File | Class | Responsibility |
|---|---|---|
| `Maze.js` | `Maze` | Holds the grid (`1` is a wall, `0` is empty), the chamber bounds and the entrances. Provides `isInsideRoom`, `isWall`, `toggleBlock` (which protects the chamber) and `countOpenBlocks` |
| `MazeBuilder.js` | `MazeBuilder` | Generates a `Maze`: grid sizing, the cell graph, the Growing Tree algorithm, shortcuts and entrances |
| `MazeRenderer.js` | `MazeRenderer` | Draws the maze, rulers and entrances on the canvas, and converts mouse positions to row and column with `getCellAt` |
| `MazeExporter.js` | `MazeExporter` | Saves the canvas as a PNG and writes the text grid |
| `MazeGenerator.js` | `MazeGenerator` | The controller: reads and validates the settings, wires up the buttons and sliders, updates the stats and hover readout, and handles editing |

The page starts everything with one line at the end of `MazeGenerator.js`:

```js
new MazeGenerator();
```

**Design goals:** separation of concerns, modularity, reusability and maintainability. Generation never touches the canvas, so a new algorithm or export format can be added without rewriting the rest.

## Project structure

```text
.
├── src/
│   ├── JavaScripts/
│   │   ├── Maze.js
│   │   ├── MazeBuilder.js
│   │   ├── MazeExporter.js
│   │   ├── MazeGenerator.js
│   │   └── MazeRenderer.js
│   └── MazeGenerator/
│       ├── MazeGenerator.html
│       └── style.css
└── README.md
```

The HTML page loads the app with `../JavaScripts/MazeGenerator.js`, a relative path from the HTML file, and the styling lives in `style.css`.

## Roadmap

- [ ] Save and load maze configurations
- [ ] Undo and redo for manual edits
- [ ] More generation algorithms
- [ ] Difficulty presets
- [ ] More export formats
- [ ] Validation for extreme settings
- [ ] More detailed maze statistics
- [ ] Keyboard navigation and better accessibility
- [ ] Automated tests for connectivity, chamber boundaries, entrances and exports

## Disclaimer

This is an unofficial, fan-made tool. It is not affiliated with, endorsed by or sponsored by Bloxd.io, and Bloxd.io and its names belong to their respective owners.

## Author

Built by **Emmanuel Osibanjo**, known on [Bloxd.io](https://bloxd.io) as **OG__DEATH__OG**.

GitHub: [@EmmanuelOsibanjo](https://github.com/EmmanuelOsibanjo)
