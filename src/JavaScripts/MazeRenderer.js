export class MazeRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.context = canvas.getContext("2d");
        this.rulerSize = 32;
    }

    draw(maze, blockSize) {
        this.maze = maze;
        this.blockSize = blockSize;

        const ctx = this.context;
        const ruler = this.rulerSize;

        this.canvas.width = maze.width * blockSize + ruler;
        this.canvas.height = maze.height * blockSize + ruler;

        ctx.fillStyle = "#12161c";
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        for (let row = 0; row < maze.height; row++) {
            for (let col = 0; col < maze.width; col++) {
                const x = ruler + col * blockSize;
                const y = ruler + row * blockSize;

                if (maze.isInsideRoom(row, col)) {
                    ctx.fillStyle = "#ffb454";
                } else if (maze.isWall(row, col)) {
                    ctx.fillStyle = "#2a2f36";
                } else {
                    ctx.fillStyle = "#f2ede1";
                }

                ctx.fillRect(x, y, blockSize, blockSize);

                if (blockSize >= 6) {
                    ctx.strokeStyle = "rgba(0, 0, 0, 0.18)";
                    ctx.lineWidth = 1;
                    ctx.strokeRect(
                        x + 0.5,
                        y + 0.5,
                        blockSize - 1,
                        blockSize - 1
                    );
                }
            }
        }

        this.drawEntrances();
        this.drawRulers();
    }

    drawEntrances() {
        const ctx = this.context;
        const maze = this.maze;
        const entrances = maze.entrances;
        const size = this.blockSize;
        const ruler = this.rulerSize;

        ctx.fillStyle = "#59d68d";

        const north = entrances.N;
        const northStart = ruler + north.colStart * size;
        const northEnd = ruler + (north.colEnd + 1) * size;

        this.drawArrow(
            (northStart + northEnd) / 2,
            ruler,
            northStart,
            northEnd,
            "N"
        );

        const south = entrances.S;
        const southStart = ruler + south.colStart * size;
        const southEnd = ruler + (south.colEnd + 1) * size;

        this.drawArrow(
            (southStart + southEnd) / 2,
            ruler + maze.height * size,
            southStart,
            southEnd,
            "S"
        );

        const west = entrances.W;
        const westStart = ruler + west.rowStart * size;
        const westEnd = ruler + (west.rowEnd + 1) * size;

        this.drawArrow(
            ruler,
            (westStart + westEnd) / 2,
            westStart,
            westEnd,
            "W"
        );

        const east = entrances.E;
        const eastStart = ruler + east.rowStart * size;
        const eastEnd = ruler + (east.rowEnd + 1) * size;

        this.drawArrow(
            ruler + maze.width * size,
            (eastStart + eastEnd) / 2,
            eastStart,
            eastEnd,
            "E"
        );
    }

    drawArrow(center, edge, start, end, direction) {
        const ctx = this.context;
        const size = Math.max(4, this.blockSize * 0.5);

        ctx.beginPath();

        if (direction === "N") {
            ctx.moveTo(center, edge - size);
            ctx.lineTo(start, edge);
            ctx.lineTo(end, edge);
        } else if (direction === "S") {
            ctx.moveTo(center, edge + size);
            ctx.lineTo(start, edge);
            ctx.lineTo(end, edge);
        } else if (direction === "W") {
            ctx.moveTo(edge - size, center);
            ctx.lineTo(edge, start);
            ctx.lineTo(edge, end);
        } else if (direction === "E") {
            ctx.moveTo(edge + size, center);
            ctx.lineTo(edge, start);
            ctx.lineTo(edge, end);
        }

        ctx.closePath();
        ctx.fill();
    }

    drawRulers() {
        const ctx = this.context;
        const maze = this.maze;
        const size = this.blockSize;
        const ruler = this.rulerSize;

        ctx.fillStyle = "#1b212b";
        ctx.fillRect(0, 0, this.canvas.width, ruler);
        ctx.fillRect(0, 0, ruler, this.canvas.height);

        ctx.fillStyle = "#8b96a3";
        ctx.font = "10px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        let step = 5;

        if (size < 10) {
            step = 10;
        }

        if (size < 5) {
            step = 25;
        }

        if (size < 3) {
            step = 50;
        }

        for (let col = 0; col < maze.width; col += step) {
            ctx.fillText(
                String(col),
                ruler + col * size + size / 2,
                ruler / 2
            );
        }

        for (let row = 0; row < maze.height; row += step) {
            ctx.fillText(
                String(row),
                ruler / 2,
                ruler + row * size + size / 2
            );
        }
    }

    getCellAt(event) {
        const rect = this.canvas.getBoundingClientRect();

        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;

        const x = (event.clientX - rect.left) * scaleX - this.rulerSize;
        const y = (event.clientY - rect.top) * scaleY - this.rulerSize;

        if (x < 0 || y < 0) {
            return null;
        }

        const col = Math.floor(x / this.blockSize);
        const row = Math.floor(y / this.blockSize);

        if (row < 0 || row >= this.maze.height) {
            return null;
        }

        if (col < 0 || col >= this.maze.width) {
            return null;
        }

        return {
            row: row,
            col: col
        };
    }
}