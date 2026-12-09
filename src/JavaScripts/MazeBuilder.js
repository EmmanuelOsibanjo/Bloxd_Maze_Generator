import { Maze } from "./Maze.js";

export class MazeBuilder {
    clamp(value, minimum, maximum) {
        return Math.max(minimum, Math.min(maximum, value));
    }

    shuffle(items) {
        for (let i = items.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            const temporary = items[i];
            items[i] = items[j];
            items[j] = temporary;
        }

        return items;
    }

    getCellRange(index, pathWidth) {
        const start = index * (pathWidth + 1) + 1;

        return {
            start: start,
            end: start + pathWidth - 1
        };
    }

    generate(settings) {
        const pathWidth = this.clamp(settings.pathWidth, 1, 8);

        const cellsAcross = Math.max(
            3,
            Math.floor((settings.width - 1) / (pathWidth + 1))
        );

        const cellsDown = Math.max(
            3,
            Math.floor((settings.height - 1) / (pathWidth + 1))
        );

        const width = cellsAcross * (pathWidth + 1) + 1;
        const height = cellsDown * (pathWidth + 1) + 1;

        const margin = 2 * (pathWidth + 1) + 2;

        const roomWidth = this.clamp(
            settings.roomWidth,
            3,
            Math.max(3, width - margin)
        );

        const roomHeight = this.clamp(
            settings.roomHeight,
            3,
            Math.max(3, height - margin)
        );

        const mazeSettings = {
            pathWidth: pathWidth,
            roomWidth: roomWidth,
            roomHeight: roomHeight,
            difficulty: settings.difficulty,
            shortcuts: settings.shortcuts,
            cellsAcross: cellsAcross,
            cellsDown: cellsDown
        };

        const maze = new Maze(width, height, mazeSettings);
        const grid = maze.grid;

        maze.roomBounds = {
            startCol: Math.floor((width - roomWidth) / 2),
            startRow: Math.floor((height - roomHeight) / 2),
            endCol: Math.floor((width - roomWidth) / 2) + roomWidth - 1,
            endRow: Math.floor((height - roomHeight) / 2) + roomHeight - 1
        };

        // Open the individual maze cells.
        for (let row = 0; row < cellsDown; row++) {
            const rowRange = this.getCellRange(row, pathWidth);

            for (let col = 0; col < cellsAcross; col++) {
                const colRange = this.getCellRange(col, pathWidth);

                for (let r = rowRange.start; r <= rowRange.end; r++) {
                    for (let c = colRange.start; c <= colRange.end; c++) {
                        grid[r][c] = 0;
                    }
                }
            }
        }

        // Make the central chamber hollow.
        const room = maze.roomBounds;

        for (let row = room.startRow; row <= room.endRow; row++) {
            for (let col = room.startCol; col <= room.endCol; col++) {
                grid[row][col] = 0;
            }
        }

        // Treat the chamber as one node in the maze.
        function getNodeId(row, col) {
            const cellRow = this.getCellRange(row, pathWidth).start;
            const cellCol = this.getCellRange(col, pathWidth).start;

            if (maze.isInsideRoom(cellRow, cellCol)) {
                return "ROOM";
            }

            return row + "," + col;
        }

        const getNode = getNodeId.bind(this);
        const connections = new Map();

        function addConnection(from, to, edge) {
            if (!connections.has(from)) {
                connections.set(from, []);
            }

            connections.get(from).push({
                other: to,
                edge: edge
            });
        }

        // Connect every cell to its neighbours.
        for (let row = 0; row < cellsDown; row++) {
            for (let col = 0; col < cellsAcross; col++) {
                const current = getNode(row, col);
                const rowRange = this.getCellRange(row, pathWidth);
                const colRange = this.getCellRange(col, pathWidth);

                if (col + 1 < cellsAcross) {
                    const neighbour = getNode(row, col + 1);

                    if (current !== neighbour) {
                        const wallCol = colRange.end + 1;

                        const edge = {
                            direction: "horizontal",
                            wallPosition: wallCol,
                            start: rowRange.start,
                            end: rowRange.end
                        };

                        addConnection(current, neighbour, edge);
                        addConnection(neighbour, current, edge);
                    }
                }

                if (row + 1 < cellsDown) {
                    const neighbour = getNode(row + 1, col);

                    if (current !== neighbour) {
                        const wallRow = rowRange.end + 1;

                        const edge = {
                            direction: "vertical",
                            wallPosition: wallRow,
                            start: colRange.start,
                            end: colRange.end
                        };

                        addConnection(current, neighbour, edge);
                        addConnection(neighbour, current, edge);
                    }
                }
            }
        }

        function openConnection(edge) {
            if (edge.direction === "horizontal") {
                for (let row = edge.start; row <= edge.end; row++) {
                    grid[row][edge.wallPosition] = 0;
                }
            } else {
                for (let col = edge.start; col <= edge.end; col++) {
                    grid[edge.wallPosition][col] = 0;
                }
            }
        }

        // Build a connected maze using a growing-tree approach.
        const visited = new Set();
        visited.add("ROOM");

        const active = ["ROOM"];
        const edgeQueues = new Map();

        function getEdges(node) {
            if (!edgeQueues.has(node)) {
                const edges = (connections.get(node) || []).slice();
                this.shuffle(edges);
                edgeQueues.set(node, edges);
            }

            return edgeQueues.get(node);
        }

        const getNodeEdges = getEdges.bind(this);

        while (active.length > 0) {
            let activeIndex;

            if (Math.random() * 100 < settings.difficulty) {
                activeIndex = active.length - 1;
            } else {
                activeIndex = Math.floor(Math.random() * active.length);
            }

            const current = active[activeIndex];
            const edges = getNodeEdges(current);
            let chosen = null;

            while (edges.length > 0) {
                const candidate = edges.pop();

                if (!visited.has(candidate.other)) {
                    chosen = candidate;
                    break;
                }
            }

            if (chosen === null) {
                active.splice(activeIndex, 1);
            } else {
                openConnection(chosen.edge);
                visited.add(chosen.other);
                active.push(chosen.other);
            }
        }

        // Add extra passages if shortcuts are requested.
        if (settings.shortcuts > 0) {
            const possibleShortcuts = [];
            const seen = new Set();

            for (const [node, edges] of connections) {
                for (const connection of edges) {
                    const edge = connection.edge;

                    const edgeKey =
                        edge.direction + "|" +
                        edge.wallPosition + "|" +
                        edge.start + "|" +
                        edge.end;

                    const connectionKey = [node, connection.other]
                        .sort()
                        .join("|") + "|" + edgeKey;

                    if (seen.has(connectionKey)) {
                        continue;
                    }

                    seen.add(connectionKey);

                    let isClosed = false;

                    if (edge.direction === "horizontal") {
                        for (let row = edge.start; row <= edge.end; row++) {
                            if (grid[row][edge.wallPosition] === 1) {
                                isClosed = true;
                            }
                        }
                    } else {
                        for (let col = edge.start; col <= edge.end; col++) {
                            if (grid[edge.wallPosition][col] === 1) {
                                isClosed = true;
                            }
                        }
                    }

                    if (isClosed) {
                        possibleShortcuts.push(edge);
                    }
                }
            }

            this.shuffle(possibleShortcuts);

            const shortcutCount = Math.round(
                possibleShortcuts.length * settings.shortcuts / 100
            );

            for (let i = 0; i < shortcutCount; i++) {
                openConnection(possibleShortcuts[i]);
            }
        }

        // Open one entrance on every side.
        const middleCol = Math.floor(cellsAcross / 2);
        const middleRow = Math.floor(cellsDown / 2);

        const colRange = this.getCellRange(middleCol, pathWidth);
        const rowRange = this.getCellRange(middleRow, pathWidth);

        for (let col = colRange.start; col <= colRange.end; col++) {
            grid[0][col] = 0;
            grid[height - 1][col] = 0;
        }

        for (let row = rowRange.start; row <= rowRange.end; row++) {
            grid[row][0] = 0;
            grid[row][width - 1] = 0;
        }

        maze.entrances = {
            N: {
                row: 0,
                colStart: colRange.start,
                colEnd: colRange.end
            },
            S: {
                row: height - 1,
                colStart: colRange.start,
                colEnd: colRange.end
            },
            W: {
                col: 0,
                rowStart: rowRange.start,
                rowEnd: rowRange.end
            },
            E: {
                col: width - 1,
                rowStart: rowRange.start,
                rowEnd: rowRange.end
            }
        };

        return maze;
    }
}