/**
 * Table Editor Modal
 * Provides a sub-modal for editing table content, cells, and headers
 */

import { DOMUtils } from '../utils/DOMUtils.js';
import { CellUtils } from '../utils/CellUtils.js';
import { conditionsWithHide, renderList, attachLists, readLists } from '../utils/ListField.js';

const CELL_FORMATS = [
    ['', 'None'],
    ['number', 'Number'],
    ['currency', 'Currency'],
    ['percentage', 'Percentage']
];

export class TableEditorModal {
    constructor(component, parentModal) {
        this.component = component;
        this.parentModal = parentModal;
        this.modal = null;
        this.currentCellEditor = null;
    }

    /**
     * Open the table editor modal
     */
    open() {
        this.createModal();
        this.renderTable();
        this.attachEventListeners();
        this.modal.style.display = 'block';
        document.body.classList.add('calxiform-table-editor-open');
    }

    /**
     * Close the table editor modal
     */
    close() {
        if (this.currentCellEditor) {
            this.closeCellEditor();
        }

        if (this.modal) {
            this.modal.style.display = 'none';
            this.modal.remove();
            this.modal = null;
        }

        document.body.classList.remove('calxiform-table-editor-open');
    }

    /**
     * Create modal HTML
     */
    createModal() {
        const rows = this.component.config.rows || 3;
        const cols = this.component.config.cols || 3;

        const modalHTML = `
            <div id="calxiform-table-editor-modal" class="calxiform-table-editor-modal">
                <div class="calxiform-table-editor-content">
                    <div class="calxiform-table-editor-header">
                        <h3>Edit Table Content</h3>
                        <button type="button" class="calxiform-table-editor-close">&times;</button>
                    </div>
                    <div class="calxiform-table-editor-body">
                        <div class="calxiform-table-editor-info">
                            <p>Click on any header (th) or cell (td) to edit its content and style.</p>
                            <p>Table dimensions: ${rows} rows × ${cols} columns</p>
                        </div>
                        <div class="calxiform-table-editor-preview" id="calxiform-table-editor-preview">
                            <!-- Table will be rendered here -->
                        </div>
                    </div>
                    <div class="calxiform-table-editor-footer">
                        <button type="button" class="button calxiform-table-editor-done">Done</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.modal = document.getElementById('calxiform-table-editor-modal');
    }

    /**
     * Render the interactive table
     */
    renderTable() {
        // A cell can be edited without this modal
        if (!this.modal) return;

        const preview = this.modal.querySelector('#calxiform-table-editor-preview');
        if (!preview) return;

        const rows = this.component.config.rows || 3;
        const cols = this.component.config.cols || 3;
        const tableId = this.component.config.tableId || 'T1';
        const startAddress = this.component.config.startAddress || 'A1';
        const headers = this.component.config.headers || [];
        const cells = this.component.config.cells || {};

        // Parse start address
        const startCol = CellUtils.columnToIndex(startAddress.replace(/[0-9]/g, ''));
        const startRow = parseInt(startAddress.replace(/[^0-9]/g, '')) - 1;

        let tableHTML = '<table class="calxiform-editable-table">';

        // Render headers
        tableHTML += '<thead><tr>';
        for (let col = 0; col < cols; col++) {
            const colLetter = CellUtils.indexToColumn(startCol + col);
            const cellRef = colLetter;
            const headerData = headers[col] || {};
            const headerText = headerData.text || colLetter;
            const headerStyle = this.buildCellStyle(headerData.style);
            const headerClass = headerData.cssClass || '';

            tableHTML += `<th class="calxiform-editable-cell calxiform-header-cell ${headerClass}"
                             style="${headerStyle}"
                             data-cell-ref="${cellRef}"
                             data-col="${col}"
                             data-type="header">
                            ${DOMUtils.escapeHtml(headerText)}
                          </th>`;
        }
        tableHTML += '</tr></thead>';

        // Render body rows
        tableHTML += '<tbody>';
        for (let row = 0; row < rows; row++) {
            tableHTML += '<tr>';
            for (let col = 0; col < cols; col++) {
                const cellAddress = CellUtils.getCellRef(startAddress, col, row);
                const cellRef = `${tableId}_${cellAddress}`;
                const cellData = cells[cellRef] || {};
                const cellText = cellData.text || '';
                const cellFormula = cellData.formula || '';
                const cellStyle = this.buildCellStyle(cellData.style);
                const cellClass = cellData.cssClass || '';

                const displayValue = cellFormula ? `=${cellFormula}` : cellText || cellAddress;

                tableHTML += `<td class="calxiform-editable-cell ${cellClass}"
                                 style="${cellStyle}"
                                 data-cell-ref="${cellRef}"
                                 data-row="${row}"
                                 data-col="${col}"
                                 data-cell-address="${cellAddress}"
                                 data-type="cell">
                                ${DOMUtils.escapeHtml(displayValue)}
                              </td>`;
            }
            tableHTML += '</tr>';
        }
        tableHTML += '</tbody>';

        tableHTML += '</table>';

        preview.innerHTML = tableHTML;

        // Attach cell click handlers
        this.attachCellHandlers();
    }

    /**
     * Build inline style string from style object
     */
    buildCellStyle(styleObj) {
        if (!styleObj) return '';

        const styles = [];
        if (styleObj.bgColor) styles.push(`background-color: ${styleObj.bgColor}`);
        if (styleObj.textColor) styles.push(`color: ${styleObj.textColor}`);
        if (styleObj.align) styles.push(`text-align: ${styleObj.align}`);
        if (styleObj.weight) styles.push(`font-weight: ${styleObj.weight}`);
        if (styleObj.fontStyle) styles.push(`font-style: ${styleObj.fontStyle}`);
        if (styleObj.fontSize) styles.push(`font-size: ${styleObj.fontSize}`);

        return styles.join('; ');
    }

    /**
     * Attach click handlers to cells
     */
    attachCellHandlers() {
        const cells = this.modal.querySelectorAll('.calxiform-editable-cell');
        cells.forEach(cell => {
            cell.addEventListener('click', (e) => {
                const cellRef = cell.dataset.cellRef;
                const cellAddress = cell.dataset.cellAddress;
                const type = cell.dataset.type;

                if (type === 'header') {
                    const col = parseInt(cell.dataset.col);
                    this.openHeaderEditor(cellRef, col);
                } else {
                    this.openCellEditor(cellRef, cellAddress);
                }
            });
        });
    }

    /**
     * Open cell editor
     */
    openCellEditor(cellRef, cellAddress) {
        // Close existing cell editor if open
        if (this.currentCellEditor) {
            this.closeCellEditor();
        }

        const cells = this.component.config.cells || {};
        const cellData = cells[cellRef] || {};

        const cellText = cellData.text || '';
        const cellFormula = cellData.formula || '';
        const cellStyle = cellData.style || {};
        const cellClass = cellData.cssClass || '';

        // Use cellAddress for display if provided
        const displayRef = cellAddress || cellRef;

        const editorHTML = `
            <div class="calxiform-cell-editor-modal">
                <div class="calxiform-cell-editor-content">
                    <div class="calxiform-cell-editor-header">
                        <h4>Edit Cell ${DOMUtils.escapeHtml(displayRef)}</h4>
                        <button type="button" class="calxiform-cell-editor-close">&times;</button>
                    </div>
                    <div class="calxiform-cell-editor-body">
                        <div class="calxiform-editor-tabs">
                            <button type="button" class="calxiform-tab-btn active" data-tab="content">Content</button>
                            <button type="button" class="calxiform-tab-btn" data-tab="style">Style</button>
                            <button type="button" class="calxiform-tab-btn" data-tab="conditions">Conditions</button>
                        </div>

                        <div class="calxiform-tab-content" data-tab-content="conditions">
                            ${renderList('conditions', conditionsWithHide('Hide the row'), cellData.conditions, 'Add Condition')}
                            <p class="calxiform-field-help">The first condition that is met is used</p>
                        </div>

                        <div class="calxiform-tab-content active" data-tab-content="content">
                            <div class="calxiform-field">
                                <label>Text Value</label>
                                <input type="text"
                                       class="calxiform-cell-text"
                                       value="${DOMUtils.escapeHtml(cellText)}"
                                       placeholder="Enter text value">
                            </div>
                            <div class="calxiform-field">
                                <label>Formula (optional)</label>
                                <input type="text"
                                       class="calxiform-cell-formula"
                                       value="${DOMUtils.escapeHtml(cellFormula)}"
                                       placeholder="e.g., A1 + B1">
                                <p class="calxiform-field-help">If formula is set, it overrides text value</p>
                            </div>
                            <div class="calxiform-style-grid">
                                <div class="calxiform-field">
                                    <label>Number Format</label>
                                    <select class="calxiform-cell-format">
                                        ${CELL_FORMATS.map(([value, label]) => `<option value="${value}" ${value === cellData.format ? 'selected' : ''}>${label}</option>`).join('')}
                                    </select>
                                </div>
                                <div class="calxiform-field">
                                    <label>Decimal Places</label>
                                    <input type="number" class="calxiform-cell-decimals" min="0" max="20" value="${DOMUtils.escapeHtml(cellData.decimals ?? 2)}">
                                </div>
                                <div class="calxiform-field">
                                    <label>Currency Symbol</label>
                                    <input type="text" class="calxiform-cell-currency" value="${DOMUtils.escapeHtml(cellData.currencySymbol || '$')}">
                                </div>
                            </div>
                        </div>

                        <div class="calxiform-tab-content" data-tab-content="style">
                            <div class="calxiform-style-grid">
                                <div class="calxiform-field">
                                    <label>CSS Class</label>
                                    <input type="text"
                                           class="calxiform-cell-css-class"
                                           value="${DOMUtils.escapeHtml(cellClass)}"
                                           placeholder="custom-class">
                                </div>
                                <div class="calxiform-field">
                                    <label>Background Color</label>
                                    <input type="color"
                                           class="calxiform-cell-bg-color"
                                           value="${cellStyle.bgColor || '#ffffff'}">
                                </div>
                                <div class="calxiform-field">
                                    <label>Text Color</label>
                                    <input type="color"
                                           class="calxiform-cell-text-color"
                                           value="${cellStyle.textColor || '#000000'}">
                                </div>
                                <div class="calxiform-field">
                                    <label>Text Align</label>
                                    <select class="calxiform-cell-align">
                                        <option value="">Default</option>
                                        <option value="left" ${cellStyle.align === 'left' ? 'selected' : ''}>Left</option>
                                        <option value="center" ${cellStyle.align === 'center' ? 'selected' : ''}>Center</option>
                                        <option value="right" ${cellStyle.align === 'right' ? 'selected' : ''}>Right</option>
                                    </select>
                                </div>
                                <div class="calxiform-field">
                                    <label>Font Weight</label>
                                    <select class="calxiform-cell-weight">
                                        <option value="">Normal</option>
                                        <option value="bold" ${cellStyle.weight === 'bold' ? 'selected' : ''}>Bold</option>
                                        <option value="700" ${cellStyle.weight === '700' ? 'selected' : ''}>Bold (700)</option>
                                        <option value="300" ${cellStyle.weight === '300' ? 'selected' : ''}>Light</option>
                                    </select>
                                </div>
                                <div class="calxiform-field">
                                    <label>Font Style</label>
                                    <select class="calxiform-cell-font-style">
                                        <option value="">Normal</option>
                                        <option value="italic" ${cellStyle.fontStyle === 'italic' ? 'selected' : ''}>Italic</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="calxiform-cell-editor-footer">
                        <button type="button" class="button calxiform-cell-clear">Clear All</button>
                        <button type="button" class="button button-primary calxiform-cell-save">Save</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', editorHTML);
        this.currentCellEditor = document.querySelector('.calxiform-cell-editor-modal');
        this.closeCellEditorOnEscape();

        this.attachCellEditorHandlers(cellRef);

        // Focus on text input
        const textInput = this.currentCellEditor.querySelector('.calxiform-cell-text');
        if (textInput) {
            setTimeout(() => textInput.focus(), 100);
        }
    }

    /**
     * Open header editor
     */
    openHeaderEditor(cellRef, colIndex) {
        // Close existing cell editor if open
        if (this.currentCellEditor) {
            this.closeCellEditor();
        }

        const headers = this.component.config.headers || [];
        const headerData = headers[colIndex] || {};

        const headerText = headerData.text || CellUtils.indexToColumn(colIndex);
        const headerStyle = headerData.style || {};
        const headerClass = headerData.cssClass || '';

        const editorHTML = `
            <div class="calxiform-cell-editor-modal">
                <div class="calxiform-cell-editor-content">
                    <div class="calxiform-cell-editor-header">
                        <h4>Edit Header ${cellRef}</h4>
                        <button type="button" class="calxiform-cell-editor-close">&times;</button>
                    </div>
                    <div class="calxiform-cell-editor-body">
                        <div class="calxiform-editor-tabs">
                            <button type="button" class="calxiform-tab-btn active" data-tab="content">Content</button>
                            <button type="button" class="calxiform-tab-btn" data-tab="style">Style</button>
                        </div>

                        <div class="calxiform-tab-content active" data-tab-content="content">
                            <div class="calxiform-field">
                                <label>Header Text</label>
                                <input type="text"
                                       class="calxiform-header-text"
                                       value="${DOMUtils.escapeHtml(headerText)}"
                                       placeholder="Column ${colIndex + 1}">
                            </div>
                        </div>

                        <div class="calxiform-tab-content" data-tab-content="style">
                            <div class="calxiform-style-grid">
                                <div class="calxiform-field">
                                    <label>CSS Class</label>
                                    <input type="text"
                                           class="calxiform-header-css-class"
                                           value="${DOMUtils.escapeHtml(headerClass)}"
                                           placeholder="custom-class">
                                </div>
                                <div class="calxiform-field">
                                    <label>Background Color</label>
                                    <input type="color"
                                           class="calxiform-header-bg-color"
                                           value="${headerStyle.bgColor || '#f0f0f1'}">
                                </div>
                                <div class="calxiform-field">
                                    <label>Text Color</label>
                                    <input type="color"
                                           class="calxiform-header-text-color"
                                           value="${headerStyle.textColor || '#000000'}">
                                </div>
                                <div class="calxiform-field">
                                    <label>Text Align</label>
                                    <select class="calxiform-header-align">
                                        <option value="">Default</option>
                                        <option value="left" ${headerStyle.align === 'left' ? 'selected' : ''}>Left</option>
                                        <option value="center" ${headerStyle.align === 'center' ? 'selected' : ''}>Center</option>
                                        <option value="right" ${headerStyle.align === 'right' ? 'selected' : ''}>Right</option>
                                    </select>
                                </div>
                                <div class="calxiform-field">
                                    <label>Font Weight</label>
                                    <select class="calxiform-header-weight">
                                        <option value="">Normal</option>
                                        <option value="bold" ${headerStyle.weight === 'bold' ? 'selected' : ''}>Bold</option>
                                        <option value="700" ${headerStyle.weight === '700' ? 'selected' : ''}>Bold (700)</option>
                                        <option value="300" ${headerStyle.weight === '300' ? 'selected' : ''}>Light</option>
                                    </select>
                                </div>
                                <div class="calxiform-field">
                                    <label>Font Style</label>
                                    <select class="calxiform-header-font-style">
                                        <option value="">Normal</option>
                                        <option value="italic" ${headerStyle.fontStyle === 'italic' ? 'selected' : ''}>Italic</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="calxiform-cell-editor-footer">
                        <button type="button" class="button calxiform-header-clear">Clear All</button>
                        <button type="button" class="button button-primary calxiform-header-save">Save</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', editorHTML);
        this.currentCellEditor = document.querySelector('.calxiform-cell-editor-modal');
        this.closeCellEditorOnEscape();

        this.attachHeaderEditorHandlers(cellRef, colIndex);

        // Focus on text input
        const textInput = this.currentCellEditor.querySelector('.calxiform-header-text');
        if (textInput) {
            setTimeout(() => textInput.focus(), 100);
        }
    }

    /**
     * Attach event handlers to cell editor
     */
    attachCellEditorHandlers(cellRef) {
        if (!this.currentCellEditor) return;

        attachLists(this.currentCellEditor);

        // Tab switching
        const tabBtns = this.currentCellEditor.querySelectorAll('.calxiform-tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabName = btn.dataset.tab;

                // Update active tab button
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Update active tab content
                const tabContents = this.currentCellEditor.querySelectorAll('.calxiform-tab-content');
                tabContents.forEach(content => {
                    if (content.dataset.tabContent === tabName) {
                        content.classList.add('active');
                    } else {
                        content.classList.remove('active');
                    }
                });
            });
        });

        // Save button
        const saveBtn = this.currentCellEditor.querySelector('.calxiform-cell-save');
        saveBtn?.addEventListener('click', () => {
            this.saveCellData(cellRef);
            this.closeCellEditor();
            this.renderTable();
        });

        // Clear button
        const clearBtn = this.currentCellEditor.querySelector('.calxiform-cell-clear');
        clearBtn?.addEventListener('click', () => {
            this.clearCellData(cellRef);
            this.closeCellEditor();
            this.renderTable();
        });

        // Close button
        const closeBtn = this.currentCellEditor.querySelector('.calxiform-cell-editor-close');
        closeBtn?.addEventListener('click', () => {
            this.closeCellEditor();
        });

        // Click outside to close
        this.currentCellEditor.addEventListener('click', (e) => {
            if (e.target === this.currentCellEditor) {
                this.closeCellEditor();
            }
        });
    }

    /**
     * Attach event handlers to header editor
     */
    attachHeaderEditorHandlers(cellRef, colIndex) {
        if (!this.currentCellEditor) return;

        // Tab switching (same as cell editor)
        const tabBtns = this.currentCellEditor.querySelectorAll('.calxiform-tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabName = btn.dataset.tab;

                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const tabContents = this.currentCellEditor.querySelectorAll('.calxiform-tab-content');
                tabContents.forEach(content => {
                    if (content.dataset.tabContent === tabName) {
                        content.classList.add('active');
                    } else {
                        content.classList.remove('active');
                    }
                });
            });
        });

        // Save button
        const saveBtn = this.currentCellEditor.querySelector('.calxiform-header-save');
        saveBtn?.addEventListener('click', () => {
            this.saveHeaderData(colIndex);
            this.closeCellEditor();
            this.renderTable();
        });

        // Clear button
        const clearBtn = this.currentCellEditor.querySelector('.calxiform-header-clear');
        clearBtn?.addEventListener('click', () => {
            this.clearHeaderData(colIndex);
            this.closeCellEditor();
            this.renderTable();
        });

        // Close button
        const closeBtn = this.currentCellEditor.querySelector('.calxiform-cell-editor-close');
        closeBtn?.addEventListener('click', () => {
            this.closeCellEditor();
        });

        // Click outside to close
        this.currentCellEditor.addEventListener('click', (e) => {
            if (e.target === this.currentCellEditor) {
                this.closeCellEditor();
            }
        });
    }

    /**
     * Save cell data from editor
     */
    saveCellData(cellRef) {
        if (!this.currentCellEditor) return;

        const text = this.currentCellEditor.querySelector('.calxiform-cell-text')?.value || '';
        const formula = this.currentCellEditor.querySelector('.calxiform-cell-formula')?.value || '';
        const cssClass = this.currentCellEditor.querySelector('.calxiform-cell-css-class')?.value || '';
        const bgColor = this.currentCellEditor.querySelector('.calxiform-cell-bg-color')?.value || '';
        const textColor = this.currentCellEditor.querySelector('.calxiform-cell-text-color')?.value || '';
        const align = this.currentCellEditor.querySelector('.calxiform-cell-align')?.value || '';
        const weight = this.currentCellEditor.querySelector('.calxiform-cell-weight')?.value || '';
        const fontStyle = this.currentCellEditor.querySelector('.calxiform-cell-font-style')?.value || '';

        // Initialize cells object if needed
        if (!this.component.config.cells) {
            this.component.config.cells = {};
        }

        const { conditions } = readLists(this.currentCellEditor);

        // Only for cells that have a format
        const format = this.currentCellEditor.querySelector('.calxiform-cell-format')?.value;
        const decimals = parseInt(this.currentCellEditor.querySelector('.calxiform-cell-decimals')?.value);
        const numberFormat = format ? {
            format,
            decimals: isNaN(decimals) ? 2 : decimals,
            ...(format === 'currency' ? { currencySymbol: this.currentCellEditor.querySelector('.calxiform-cell-currency').value || '$' } : {})
        } : {};

        // Save cell data
        this.component.config.cells[cellRef] = {
            text: text,
            formula: formula,
            cssClass: cssClass,
            style: {
                bgColor: bgColor !== '#ffffff' ? bgColor : '',
                textColor: textColor !== '#000000' ? textColor : '',
                align: align,
                weight: weight,
                fontStyle: fontStyle
            },
            ...numberFormat,
            ...(conditions?.length ? { conditions } : {})
        };
    }

    /**
     * Save header data from editor
     */
    saveHeaderData(colIndex) {
        if (!this.currentCellEditor) return;

        const text = this.currentCellEditor.querySelector('.calxiform-header-text')?.value || '';
        const cssClass = this.currentCellEditor.querySelector('.calxiform-header-css-class')?.value || '';
        const bgColor = this.currentCellEditor.querySelector('.calxiform-header-bg-color')?.value || '';
        const textColor = this.currentCellEditor.querySelector('.calxiform-header-text-color')?.value || '';
        const align = this.currentCellEditor.querySelector('.calxiform-header-align')?.value || '';
        const weight = this.currentCellEditor.querySelector('.calxiform-header-weight')?.value || '';
        const fontStyle = this.currentCellEditor.querySelector('.calxiform-header-font-style')?.value || '';

        // Initialize headers array if needed
        if (!this.component.config.headers) {
            this.component.config.headers = [];
        }

        // Save header data
        this.component.config.headers[colIndex] = {
            text: text,
            cssClass: cssClass,
            style: {
                bgColor: bgColor !== '#f0f0f1' ? bgColor : '',
                textColor: textColor !== '#000000' ? textColor : '',
                align: align,
                weight: weight,
                fontStyle: fontStyle
            }
        };
    }

    /**
     * Clear cell data
     */
    clearCellData(cellRef) {
        if (this.component.config.cells) {
            delete this.component.config.cells[cellRef];
        }
    }

    /**
     * Clear header data
     */
    clearHeaderData(colIndex) {
        if (this.component.config.headers) {
            delete this.component.config.headers[colIndex];
        }
    }

    /**
     * Escape closes the cell or header editor, not the modals below it
     */
    closeCellEditorOnEscape() {
        this.currentCellEditor.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                e.stopPropagation();
                this.closeCellEditor();
            }
        });
    }

    /**
     * Close cell/header editor
     */
    closeCellEditor() {
        if (this.currentCellEditor) {
            this.currentCellEditor.remove();
            this.currentCellEditor = null;
        }
    }

    /**
     * Attach event listeners to main modal
     */
    attachEventListeners() {
        if (!this.modal) return;

        // Close button
        const closeBtn = this.modal.querySelector('.calxiform-table-editor-close');
        closeBtn?.addEventListener('click', () => this.close());

        // Done button
        const doneBtn = this.modal.querySelector('.calxiform-table-editor-done');
        doneBtn?.addEventListener('click', () => this.close());

        // Click outside to close
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.close();
            }
        });

        // ESC key
        this.escHandler = (e) => {
            if (e.key === 'Escape') {
                if (this.currentCellEditor) {
                    this.closeCellEditor();
                } else {
                    this.close();
                }
            }
        };
        document.addEventListener('keydown', this.escHandler);
    }

    /**
     * Cleanup
     */
    destroy() {
        if (this.escHandler) {
            document.removeEventListener('keydown', this.escHandler);
        }
        this.close();
    }
}
