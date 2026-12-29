/**
 * Cell reference utilities for CalxJS
 */

export const CellUtils = {
    /**
     * Get cell reference from base cell and offsets
     * @param {string} baseCell - Base cell (e.g., 'A1')
     * @param {number} colOffset - Column offset
     * @param {number} rowOffset - Row offset
     * @returns {string} Cell reference (e.g., 'B3')
     */
    getCellRef(baseCell, colOffset, rowOffset) {
        const match = baseCell.match(/([A-Z]+)(\d+)/);
        if (!match) return 'A1';

        const baseCol = this.columnToIndex(match[1]);
        const baseRow = parseInt(match[2]);

        const newCol = baseCol + colOffset;
        const newRow = baseRow + rowOffset;

        return this.indexToColumn(newCol) + newRow;
    },

    /**
     * Convert column letter to index (A=0, B=1, etc.)
     * @param {string} col - Column letter(s)
     * @returns {number} Column index
     */
    columnToIndex(col) {
        let index = 0;
        for (let i = 0; i < col.length; i++) {
            index = index * 26 + (col.charCodeAt(i) - 65 + 1);
        }
        return index - 1;
    },

    /**
     * Convert column index to letter (0=A, 1=B, etc.)
     * @param {number} index - Column index
     * @returns {string} Column letter(s)
     */
    indexToColumn(index) {
        let col = '';
        while (index >= 0) {
            col = String.fromCharCode((index % 26) + 65) + col;
            index = Math.floor(index / 26) - 1;
        }
        return col;
    },

    /**
     * Validate cell reference format
     * @param {string} cellRef - Cell reference
     * @returns {boolean} Is valid
     */
    isValidCellRef(cellRef) {
        return /^[A-Z]+[0-9]+$/.test(cellRef);
    },

    /**
     * Parse cell reference into parts
     * @param {string} cellRef - Cell reference
     * @returns {{column: string, row: number, columnIndex: number} | null}
     */
    parseCellRef(cellRef) {
        const match = cellRef.match(/([A-Z]+)(\d+)/);
        if (!match) return null;

        return {
            column: match[1],
            row: parseInt(match[2]),
            columnIndex: this.columnToIndex(match[1])
        };
    }
};
