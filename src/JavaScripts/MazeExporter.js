export class MazeExporter {
    constructor() {
        this.filePrefix = "cindermaze";
    }

    saveAsImage(canvas, maze) {
        canvas.toBlob((blob) => {
            if (blob === null) {
                return;
            }

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = this.filePrefix + "_" +
                maze.width + "x" + maze.height + ".png";

            link.click();
            URL.revokeObjectURL(url);
        });
    }

    saveAsText(maze) {
        let output = "";

        output += "# CINDERMAZE blueprint\n";
        output += "# Size: " + maze.width + " x " + maze.height + "\n";
        output += "# # = solid, . = empty, O = chamber, N/E/S/W = entrance\n\n";

        for (let row = 0; row < maze.height; row++) {
            let line = "";

            for (let col = 0; col < maze.width; col++) {
                let character;

                if (
                    row === maze.entrances.N.row &&
                    col >= maze.entrances.N.colStart &&
                    col <= maze.entrances.N.colEnd
                ) {
                    character = "N";
                } else if (
                    row === maze.entrances.S.row &&
                    col >= maze.entrances.S.colStart &&
                    col <= maze.entrances.S.colEnd
                ) {
                    character = "S";
                } else if (
                    col === maze.entrances.W.col &&
                    row >= maze.entrances.W.rowStart &&
                    row <= maze.entrances.W.rowEnd
                ) {
                    character = "W";
                } else if (
                    col === maze.entrances.E.col &&
                    row >= maze.entrances.E.rowStart &&
                    row <= maze.entrances.E.rowEnd
                ) {
                    character = "E";
                } else if (maze.isInsideRoom(row, col)) {
                    character = "O";
                } else if (maze.isWall(row, col)) {
                    character = "#";
                } else {
                    character = ".";
                }

                line += character;
            }

            output += line + "\n";
        }

        const blob = new Blob([output], {
            type: "text/plain"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = this.filePrefix + "_" +
            maze.width + "x" + maze.height + ".txt";

        link.click();
        URL.revokeObjectURL(url);
    }
}