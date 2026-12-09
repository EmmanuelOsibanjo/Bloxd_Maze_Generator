export class Maze {
    constructor(width, height, settings) {
        this.width = width;
        this.height = height;
        this.settings = settings;

        // 1 means a wall. 0 means an empty block.
        this.grid = [];

        for (let row = 0; row < height; row++) {
            const newRow = new Uint8Array(width);
            newRow.fill(1);
            this.grid.push(newRow);
        }

        this.roomBounds = null;
        this.entrances = {};
    }

    isInsideRoom(row, col) {
        if (this.roomBounds === null) {
            return false;
        }

        const room = this.roomBounds;

        return row >= room.startRow &&
            row <= room.endRow &&
            col >= room.startCol &&
            col <= room.endCol;
    }

    isWall(row, col) {
        return this.grid[row][col] === 1;
    }

    toggleBlock(row, col) {
        if (this.isInsideRoom(row, col)) {
            return;
        }

        if (this.grid[row][col] === 1) {
            this.grid[row][col] = 0;
        } else {
            this.grid[row][col] = 1;
        }
    }

    countOpenBlocks() {
        let count = 0;

        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                if (this.grid[row][col] === 0) {
                    count++;
                }
            }
        }

        return count;
    }
}