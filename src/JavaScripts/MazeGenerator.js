import { MazeBuilder } from "./MazeBuilder.js";
import { MazeRenderer } from "./MazeRenderer.js";
import { MazeExporter } from "./MazeExporter.js";

export class MazeGenerator {
    constructor() {
        this.builder = new MazeBuilder();
        this.canvas = document.getElementById("mazeCanvas");
        this.renderer = new MazeRenderer(this.canvas);
        this.exporter = new MazeExporter();

        this.maze = null;
        this.editMode = false;
        this.blockSize = 14;

        this.getElements();
        this.addEventListeners();
        this.generateMaze();
    }

    getElements() {
        this.mazeWidthInput = document.getElementById("mazeW");
        this.mazeHeightInput = document.getElementById("mazeH");
        this.pathWidthInput = document.getElementById("pathWidth");
        this.roomWidthInput = document.getElementById("roomW");
        this.roomHeightInput = document.getElementById("roomH");
        this.difficultyInput = document.getElementById("hellish");
        this.shortcutsInput = document.getElementById("shortcut");
        this.blockSizeInput = document.getElementById("cellPx");

        this.generateButton = document.getElementById("generateBtn");
        this.editButton = document.getElementById("editBtn");
        this.downloadPngButton = document.getElementById("downloadPng");
        this.downloadTxtButton = document.getElementById("downloadTxt");

        this.styleLabel = document.getElementById("styleLabel");
        this.shortcutLabel = document.getElementById("shortcutLabel");
        this.statsBox = document.getElementById("statsBox");
        this.hoverReadout = document.getElementById("hoverReadout");
        this.warningBox = document.getElementById("warnBox");
    }

    getSettings() {
        let width = parseInt(this.mazeWidthInput.value, 10);
        let height = parseInt(this.mazeHeightInput.value, 10);
        let pathWidth = parseInt(this.pathWidthInput.value, 10);
        let roomWidth = parseInt(this.roomWidthInput.value, 10);
        let roomHeight = parseInt(this.roomHeightInput.value, 10);
        let difficulty = parseInt(this.difficultyInput.value, 10);
        let shortcuts = parseInt(this.shortcutsInput.value, 10);

        if (Number.isNaN(width)) {
            width = 61;
        }

        if (Number.isNaN(height)) {
            height = 61;
        }

        if (Number.isNaN(pathWidth)) {
            pathWidth = 1;
        }

        if (Number.isNaN(roomWidth)) {
            roomWidth = 7;
        }

        if (Number.isNaN(roomHeight)) {
            roomHeight = 7;
        }

        if (Number.isNaN(difficulty)) {
            difficulty = 25;
        }

        if (Number.isNaN(shortcuts)) {
            shortcuts = 0;
        }

        width = Math.max(15, Math.min(401, width));
        height = Math.max(15, Math.min(401, height));
        pathWidth = Math.max(1, Math.min(8, pathWidth));
        difficulty = Math.max(0, Math.min(100, difficulty));
        shortcuts = Math.max(0, Math.min(50, shortcuts));

        this.mazeWidthInput.value = width;
        this.mazeHeightInput.value = height;
        this.pathWidthInput.value = pathWidth;
        this.difficultyInput.value = difficulty;
        this.shortcutsInput.value = shortcuts;

        this.blockSize = parseInt(this.blockSizeInput.value, 10);

        if (Number.isNaN(this.blockSize)) {
            this.blockSize = 14;
        }

        return {
            width: width,
            height: height,
            pathWidth: pathWidth,
            roomWidth: roomWidth,
            roomHeight: roomHeight,
            difficulty: difficulty,
            shortcuts: shortcuts
        };
    }

    generateMaze() {
        const settings = this.getSettings();

        this.maze = this.builder.generate(settings);

        this.mazeWidthInput.value = this.maze.width;
        this.mazeHeightInput.value = this.maze.height;
        this.pathWidthInput.value = this.maze.settings.pathWidth;
        this.roomWidthInput.value = this.maze.settings.roomWidth;
        this.roomHeightInput.value = this.maze.settings.roomHeight;

        if (this.maze.width * this.maze.height > 90000) {
            this.warningBox.textContent =
                "Large maze. Generation and drawing may take a few seconds.";
        } else {
            this.warningBox.textContent = "";
        }

        this.updateDifficultyLabels();
        this.updateStats();
        this.drawMaze();
    }

    drawMaze() {
        this.renderer.draw(this.maze, this.blockSize);
    }

    updateDifficultyLabels() {
        const difficulty = parseInt(this.difficultyInput.value, 10);
        const shortcuts = parseInt(this.shortcutsInput.value, 10);

        if (difficulty <= 15) {
            this.styleLabel.textContent =
                "Nightmare — dense with junctions and dead ends";
        } else if (difficulty <= 40) {
            this.styleLabel.textContent = "Brutal — frequent branching";
        } else if (difficulty <= 70) {
            this.styleLabel.textContent = "Hellish — long twisting corridors";
        } else {
            this.styleLabel.textContent = "Classic — long corridors, few junctions";
        }

        if (shortcuts === 0) {
            this.shortcutLabel.textContent =
                "None — no extra shortcuts";
        } else if (shortcuts <= 15) {
            this.shortcutLabel.textContent = "Rare shortcuts";
        } else if (shortcuts <= 30) {
            this.shortcutLabel.textContent = "Some shortcuts";
        } else {
            this.shortcutLabel.textContent = "Many alternate routes";
        }
    }

    updateStats() {
        const settings = this.maze.settings;

        this.statsBox.innerHTML =
            "Outer size: <b>" + this.maze.width + " x " +
            this.maze.height + "</b> blocks<br>" +
            "Pathway width: <b>" + settings.pathWidth + "</b> blocks<br>" +
            "Chamber: <b>" + settings.roomWidth + " x " +
            settings.roomHeight + "</b> blocks<br>" +
            "Open blocks: <b>" + this.maze.countOpenBlocks() + "</b><br>" +
            "Entrances: <b>N, E, S, W</b> (4)";
    }

    describeCell(row, col) {
        if (this.maze.isInsideRoom(row, col)) {
            return "Central chamber";
        }

        if (this.maze.isWall(row, col)) {
            return "Solid block";
        }

        return "Empty pathway";
    }

    addEventListeners() {
        this.generateButton.addEventListener("click", () => {
            this.generateMaze();
        });

        this.editButton.addEventListener("click", () => {
            this.editMode = !this.editMode;

            if (this.editMode) {
                this.editButton.textContent = "Edit blocks: on";
                this.editButton.classList.add("active");
                this.canvas.classList.add("edit-cursor");
            } else {
                this.editButton.textContent = "Edit blocks: off";
                this.editButton.classList.remove("active");
                this.canvas.classList.remove("edit-cursor");
            }
        });

        this.blockSizeInput.addEventListener("input", () => {
            this.blockSize = parseInt(this.blockSizeInput.value, 10);

            if (Number.isNaN(this.blockSize)) {
                this.blockSize = 14;
            }

            this.drawMaze();
        });

        this.difficultyInput.addEventListener("input", () => {
            this.updateDifficultyLabels();
        });

        this.shortcutsInput.addEventListener("input", () => {
            this.updateDifficultyLabels();
        });

        this.canvas.addEventListener("mousemove", (event) => {
            const cell = this.renderer.getCellAt(event);

            if (cell === null) {
                return;
            }

            const description = this.describeCell(cell.row, cell.col);

            this.hoverReadout.textContent =
                "Row " + cell.row +
                ", Col " + cell.col +
                " — " + description;
        });

        this.canvas.addEventListener("mouseleave", () => {
            this.hoverReadout.textContent =
                "Hover over the grid to see block coordinates.";
        });

        this.canvas.addEventListener("click", (event) => {
            if (!this.editMode) {
                return;
            }

            const cell = this.renderer.getCellAt(event);

            if (cell === null) {
                return;
            }

            this.maze.toggleBlock(cell.row, cell.col);
            this.drawMaze();
            this.updateStats();
        });

        this.downloadPngButton.addEventListener("click", () => {
            this.exporter.saveAsImage(this.canvas, this.maze);
        });

        this.downloadTxtButton.addEventListener("click", () => {
            this.exporter.saveAsText(this.maze);
        });
    }
}
// Start the maze generator
new MazeGenerator();