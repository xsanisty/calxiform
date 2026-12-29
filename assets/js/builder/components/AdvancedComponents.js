/**
 * Advanced Components (Table, Chart)
 */

import { BaseComponent } from './BaseComponent.js';
import { DOMUtils } from '../utils/DOMUtils.js';
import { CellUtils } from '../utils/CellUtils.js';
import { TableEditorModal } from '../editor/TableEditorModal.js';

/**
 * Table Component
 */
export class TableComponent extends BaseComponent {
    getType() {
        return 'table';
    }

    getCategory() {
        return 'display';
    }

    getSection() {
        return 'Advanced';
    }

    getDisplayName() {
        return 'Table';
    }

    getDescription() {
        return 'Display data in table format';
    }

    getIcon() {
        return 'dashicons-grid-view';
    }

    getCanvasComponent() {
        const label = this.config.label || 'Table';
        const rows = this.config.rows || 3;
        const cols = this.config.cols || 3;

        return `
            <div class="wpcalx-component" data-component-id="${this.id}" data-component-type="${this.type}" draggable="true">
                <div class="wpcalx-component-header">
                    <span class="wpcalx-component-drag-handle dashicons dashicons-move"></span>
                    <span class="wpcalx-component-title">${DOMUtils.escapeHtml(label)}</span>
                    <div class="wpcalx-component-actions">
                        <button class="wpcalx-component-edit" title="Edit">
                            <span class="dashicons dashicons-edit"></span>
                        </button>
                        <button class="wpcalx-component-delete" title="Delete">
                            <span class="dashicons dashicons-trash"></span>
                        </button>
                    </div>
                </div>
                <div class="wpcalx-component-preview">
                    <div class="wpcalx-table-preview">
                        <table>
                            <thead>
                                <tr>
                                    ${Array(cols).fill('<th>Header</th>').join('')}
                                </tr>
                            </thead>
                            <tbody>
                                ${Array(rows).fill(`<tr>${Array(cols).fill('<td>Cell</td>').join('')}</tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                    <div class="wpcalx-field-info">${rows} rows × ${cols} columns</div>
                </div>
            </div>
        `;
    }

    getEditorFields() {
        return [
            {
                title: 'Basic Settings',
                fields: [
                    {
                        type: 'text',
                        name: 'label',
                        label: 'Label',
                        value: this.config.label || ''
                    },
                    {
                        type: 'text',
                        name: 'helpText',
                        label: 'Help Text',
                        value: this.config.helpText || ''
                    }
                ]
            },
            {
                title: 'Table Structure',
                fields: [
                    {
                        type: 'number',
                        name: 'rows',
                        label: 'Number of Rows',
                        value: this.config.rows || 3,
                        helpText: 'Number of data rows (excluding header)'
                    },
                    {
                        type: 'number',
                        name: 'cols',
                        label: 'Number of Columns',
                        value: this.config.cols || 3
                    },
                    {
                        type: 'text',
                        name: 'tableId',
                        label: 'Table ID',
                        value: this.config.tableId || '',
                        helpText: 'Unique identifier for table cells (e.g., T1 for cells T1_A1, T1_A2)'
                    },
                    {
                        type: 'text',
                        name: 'startAddress',
                        label: 'Start Address',
                        value: this.config.startAddress || 'A1',
                        helpText: 'Starting cell address (e.g., A1, B2). Addresses increment automatically.'
                    }
                ]
            },
            {
                title: 'Table Content',
                fields: [
                    {
                        type: 'table-preview',
                        name: 'tablePreview',
                        label: 'Click any cell to edit',
                        helpText: 'Click on headers (th) or data cells (td) to edit their content and styling',
                        width: 'full'
                    }
                ]
            }
        ];
    }

    /**
     * Render custom field for table-preview type
     * @param {Object} field - Field configuration
     * @returns {string|null} Custom field HTML or null if not handled
     */
    renderCustomField(field) {
        if (field.type === 'table-preview') {
            return `<div class="wpcalx-table-preview-container" data-field-name="${field.name}">
                        <!-- Table will be rendered here by onEditorOpen -->
                    </div>`;
        }
        return null;
    }

    /**
     * Handle editor open - set up interactive table preview
     */
    onEditorOpen(modal, body) {
        this.renderInteractiveTable(modal, body);

        // Watch for rows/cols changes
        const rowsInput = body.querySelector('input[name="rows"]');
        const colsInput = body.querySelector('input[name="cols"]');
        const startAddressInput = body.querySelector('input[name="startAddress"]');

        if (rowsInput) {
            rowsInput.addEventListener('change', () => {
                this.renderInteractiveTable(modal, body);
            });
        }

        if (colsInput) {
            colsInput.addEventListener('change', () => {
                this.renderInteractiveTable(modal, body);
            });
        }

        if (startAddressInput) {
            startAddressInput.addEventListener('change', () => {
                this.renderInteractiveTable(modal, body);
            });
        }
    }

    /**
     * Render interactive table in editor modal
     */
    renderInteractiveTable(modal, body) {
        const container = body.querySelector('[data-field-name="tablePreview"]');
        if (!container) return;

        // Get current values from inputs
        const rowsInput = body.querySelector('input[name="rows"]');
        const colsInput = body.querySelector('input[name="cols"]');
        const tableIdInput = body.querySelector('input[name="tableId"]');
        const startAddressInput = body.querySelector('input[name="startAddress"]');

        const rows = rowsInput ? parseInt(rowsInput.value) || 3 : 3;
        const cols = colsInput ? parseInt(colsInput.value) || 3 : 3;
        const tableId = tableIdInput ? tableIdInput.value || 'T1' : 'T1';
        const startAddress = startAddressInput ? startAddressInput.value || 'A1' : 'A1';

        // Parse start address
        const startCol = CellUtils.columnToIndex(startAddress.replace(/[0-9]/g, ''));
        const startRow = parseInt(startAddress.replace(/[^0-9]/g, '')) - 1;

        const headers = this.config.headers || [];
        const cells = this.config.cells || {};

        let tableHTML = '<div class="wpcalx-editor-table-wrapper">';
        tableHTML += '<table class="wpcalx-editor-table">';

        // Render headers
        tableHTML += '<thead><tr>';
        for (let col = 0; col < cols; col++) {
            const colLetter = CellUtils.indexToColumn(startCol + col);
            const headerData = headers[col] || {};
            const headerText = headerData.text || colLetter;
            const headerStyle = DOMUtils.buildStyle(headerData.style);
            const headerClass = headerData.cssClass || '';

            tableHTML += `<th class="wpcalx-editable-cell wpcalx-header-cell ${headerClass}"
                             style="${headerStyle}"
                             data-cell-type="header"
                             data-col="${col}"
                             data-cell-ref="${colLetter}">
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
                const cellStyle = DOMUtils.buildStyle(cellData.style);
                const cellClass = cellData.cssClass || '';

                const displayValue = cellFormula ? `=${cellFormula}` : cellText || cellAddress;

                tableHTML += `<td class="wpcalx-editable-cell ${cellClass}"
                                 style="${cellStyle}"
                                 data-cell-type="cell"
                                 data-row="${row}"
                                 data-col="${col}"
                                 data-cell-ref="${cellRef}"
                                 data-cell-address="${cellAddress}">
                                ${DOMUtils.escapeHtml(displayValue)}
                              </td>`;
            }
            tableHTML += '</tr>';
        }
        tableHTML += '</tbody>';

        tableHTML += '</table>';
        tableHTML += '</div>';

        container.innerHTML = tableHTML;

        // Attach cell click handlers
        const editableCells = container.querySelectorAll('.wpcalx-editable-cell');
        editableCells.forEach(cell => {
            cell.addEventListener('click', (e) => {
                e.preventDefault();
                const cellType = cell.dataset.cellType;

                if (cellType === 'header') {
                    const col = parseInt(cell.dataset.col);
                    const cellRef = cell.dataset.cellRef;
                    this.openHeaderEditor(modal, cellRef, col);
                } else {
                    const cellRef = cell.dataset.cellRef;
                    const cellAddress = cell.dataset.cellAddress;
                    this.openCellEditor(modal, cellRef, cellAddress);
                }
            });
        });
    }

    /**
     * Open cell editor
     */
    openCellEditor(parentModal, cellRef, cellAddress) {
        const tableEditor = new TableEditorModal(this, parentModal);
        tableEditor.openCellEditor(cellRef, cellAddress);

        // Re-render table when editor closes
        const checkClosed = setInterval(() => {
            if (!tableEditor.currentCellEditor) {
                clearInterval(checkClosed);
                const body = parentModal.querySelector('.wpcalx-edit-modal-body');
                if (body) {
                    this.renderInteractiveTable(parentModal, body);
                }
            }
        }, 100);
    }

    /**
     * Open header editor
     */
    openHeaderEditor(parentModal, cellRef, colIndex) {
        const tableEditor = new TableEditorModal(this, parentModal);
        tableEditor.openHeaderEditor(cellRef, colIndex);

        // Re-render table when editor closes
        const checkClosed = setInterval(() => {
            if (!tableEditor.currentCellEditor) {
                clearInterval(checkClosed);
                const body = parentModal.querySelector('.wpcalx-edit-modal-body');
                if (body) {
                    this.renderInteractiveTable(parentModal, body);
                }
            }
        }, 100);
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Table';
        }

        const preview = element.querySelector('.wpcalx-component-preview');
        if (preview) {
            const oldRows = oldConfig.rows || 3;
            const oldCols = oldConfig.cols || 3;
            const newRows = newConfig.rows || 3;
            const newCols = newConfig.cols || 3;

            // If structure changed, return false to force rebuild
            if (oldRows !== newRows || oldCols !== newCols) {
                return false;
            }

            // Update info
            const infoDiv = preview.querySelector('.wpcalx-field-info');
            if (infoDiv) {
                infoDiv.textContent = `${newRows} rows × ${newCols} columns`;
            }
        }

        return true; // Handled update
    }

    getPreviewContent() {
        const label = this.buildLabel(this.config.label);
        const helpText = this.buildHelpText(this.config.helpText);
        const rows = this.config.rows || 3;
        const cols = this.config.cols || 3;
        const tableId = this.config.tableId || 'T1';
        const startAddress = this.config.startAddress || 'A1';
        const headers = this.config.headers || [];
        const cells = this.config.cells || {};

        // Parse start address
        const startCol = CellUtils.columnToIndex(startAddress.replace(/[0-9]/g, ''));
        const startRow = parseInt(startAddress.replace(/[^0-9]/g, '')) - 1;

        // Build table headers
        let theadHTML = '<thead><tr>';
        for (let col = 0; col < cols; col++) {
            const colLetter = CellUtils.indexToColumn(startCol + col);
            const headerData = headers[col] || {};
            const headerText = headerData.text || colLetter;
            const headerStyle = DOMUtils.buildStyle(headerData.style);
            const headerClass = headerData.cssClass || '';

            theadHTML += `<th class="${headerClass}" style="${headerStyle}">${DOMUtils.escapeHtml(headerText)}</th>`;
        }
        theadHTML += '</tr></thead>';

        // Build table body
        let tbodyHTML = '<tbody>';
        for (let row = 0; row < rows; row++) {
            tbodyHTML += '<tr>';
            for (let col = 0; col < cols; col++) {
                const cellAddress = CellUtils.getCellRef(startAddress, col, row);
                const cellRef = `${tableId}_${cellAddress}`;
                const cellData = cells[cellRef] || {};
                const cellText = cellData.text || '';
                const cellFormula = cellData.formula || '';
                const cellStyle = DOMUtils.buildStyle(cellData.style);
                const cellClass = cellData.cssClass || '';

                let cellAttrs = `class="${cellClass}" style="${cellStyle}"`;
                if (cellFormula) {
                    cellAttrs += ` data-formula="${DOMUtils.escapeHtml(cellFormula)}"`;
                } else if (cellText) {
                    cellAttrs += ` data-cell="${cellRef}"`;
                }

                const displayValue = cellFormula ? '0' : cellText;
                tbodyHTML += `<td ${cellAttrs}>${DOMUtils.escapeHtml(displayValue)}</td>`;
            }
            tbodyHTML += '</tr>';
        }
        tbodyHTML += '</tbody>';

        const tableHTML = `
            <div class="wpcalx-table-wrapper">
                ${label}
                <table class="wpcalx-table">
                    ${theadHTML}
                    ${tbodyHTML}
                </table>
                ${helpText}
            </div>
        `;

        return tableHTML;
    }
}

/**
 * Chart Component
 */
export class ChartComponent extends BaseComponent {
    getType() {
        return 'chart';
    }

    getCategory() {
        return 'display';
    }

    getSection() {
        return 'Advanced';
    }

    getDisplayName() {
        return 'Chart';
    }

    getDescription() {
        return 'Visualize data with charts';
    }

    getIcon() {
        return 'dashicons-chart-bar';
    }

    getCanvasComponent() {
        const label = this.config.label || 'Chart';
        const chartType = this.config.chartType || 'bar';
        const dataSources = this.config.dataSource || [];

        return `
            <div class="wpcalx-component" data-component-id="${this.id}" data-component-type="${this.type}">
                <div class="wpcalx-component-header">
                    <span class="wpcalx-component-drag-handle dashicons dashicons-move"></span>
                    <span class="wpcalx-component-title">${DOMUtils.escapeHtml(label)}</span>
                    <div class="wpcalx-component-actions">
                        <button class="wpcalx-component-edit" title="Edit">
                            <span class="dashicons dashicons-edit"></span>
                        </button>
                        <button class="wpcalx-component-delete" title="Delete">
                            <span class="dashicons dashicons-trash"></span>
                        </button>
                    </div>
                </div>
                <div class="wpcalx-component-preview">
                    <div class="wpcalx-chart-preview">
                        <span class="dashicons ${this.getChartIcon(chartType)}"></span>
                        <div>${chartType.toUpperCase()} Chart</div>
                    </div>
                    <div class="wpcalx-field-info">${dataSources.length} data series</div>
                </div>
            </div>
        `;
    }

    getChartIcon(chartType) {
        const icons = {
            'bar': 'dashicons-chart-bar',
            'line': 'dashicons-chart-line',
            'pie': 'dashicons-chart-pie',
            'doughnut': 'dashicons-chart-pie',
            'radar': 'dashicons-networking'
        };
        return icons[chartType] || 'dashicons-chart-bar';
    }

    getEditorFields() {
        return [
            {
                title: 'Basic Settings',
                fields: [
                    {
                        type: 'text',
                        name: 'label',
                        label: 'Label',
                        value: this.config.label || ''
                    },
                    {
                        type: 'text',
                        name: 'helpText',
                        label: 'Help Text',
                        value: this.config.helpText || ''
                    }
                ]
            },
            {
                title: 'Chart Settings',
                fields: [
                    {
                        type: 'select',
                        name: 'chartType',
                        label: 'Chart Type',
                        value: this.config.chartType || 'bar',
                        options: [
                            { value: 'bar', label: 'Bar Chart' },
                            { value: 'line', label: 'Line Chart' },
                            { value: 'pie', label: 'Pie Chart' },
                            { value: 'doughnut', label: 'Doughnut Chart' },
                            { value: 'radar', label: 'Radar Chart' }
                        ]
                    },
                    {
                        type: 'number',
                        name: 'width',
                        label: 'Width (px)',
                        value: this.config.width || 400
                    },
                    {
                        type: 'number',
                        name: 'height',
                        label: 'Height (px)',
                        value: this.config.height || 300
                    }
                ]
            },
            {
                title: 'Chart Preview & Data',
                fields: [
                    {
                        type: 'chart-preview',
                        name: 'chartPreview',
                        label: 'Preview',
                        helpText: 'Live preview of your chart. Click on series items to edit them.'
                    }
                ]
            }
        ];
    }

    /**
     * Render custom field for chart-preview type
     * @param {Object} field - Field configuration
     * @returns {string|null} Custom field HTML or null if not handled
     */
    renderCustomField(field) {
        if (field.type === 'chart-preview') {
            return `<div class="wpcalx-chart-preview-container" data-field-name="${field.name}">
                        <!-- Chart will be rendered here by onEditorOpen -->
                    </div>`;
        }
        return null;
    }

    /**
     * Called when editor modal opens
     * @param {HTMLElement} modal - Editor modal element
     * @param {HTMLElement} modalBody - Editor modal body element
     */
    onEditorOpen(modal, modalBody) {
        // Find the chart preview container
        const previewContainer = modalBody.querySelector('[data-field-name="chartPreview"]');
        if (!previewContainer) return;

        // Render interactive chart preview
        this.renderInteractiveChartPreview(modalBody, previewContainer);

        // Watch for changes to chart settings
        const chartTypeInput = modalBody.querySelector('[name="chartType"]');
        const widthInput = modalBody.querySelector('[name="width"]');
        const heightInput = modalBody.querySelector('[name="height"]');

        [chartTypeInput, widthInput, heightInput].forEach(input => {
            if (input) {
                input.addEventListener('change', () => {
                    this.renderInteractiveChartPreview(modalBody, previewContainer);
                });
            }
        });
    }

    /**
     * Render interactive chart preview
     */
    renderInteractiveChartPreview(modalBody, previewContainer) {
        const chartType = modalBody.querySelector('[name="chartType"]')?.value || 'bar';
        const width = parseInt(modalBody.querySelector('[name="width"]')?.value) || 400;
        const height = parseInt(modalBody.querySelector('[name="height"]')?.value) || 300;
        const dataSource = this.config.dataSource || [];

        let html = `
            <div class="wpcalx-editor-chart-preview">
                <div class="wpcalx-chart-canvas-wrapper" style="max-width: ${width}px; height: ${height}px;">
                    <canvas id="wpcalx-preview-canvas-${this.id}"></canvas>
                </div>
                <div class="wpcalx-chart-series-manager">
                    <div class="wpcalx-series-header">
                        <h4>Data Series</h4>
                        <button type="button" class="button button-secondary wpcalx-add-series">
                            <span class="dashicons dashicons-plus-alt2"></span> Add Series
                        </button>
                    </div>
                    <div class="wpcalx-series-list">
        `;

        if (dataSource.length === 0) {
            html += `<div class="wpcalx-empty-series">No data series. Click "Add Series" to get started.</div>`;
        } else {
            dataSource.forEach((series, index) => {
                html += `
                    <div class="wpcalx-series-item-card" data-index="${index}">
                        <div class="wpcalx-series-color-indicator" style="background-color: ${series.color || '#3498db'}"></div>
                        <div class="wpcalx-series-info">
                            <div class="wpcalx-series-label">${DOMUtils.escapeHtml(series.label || 'Unnamed Series')}</div>
                            <div class="wpcalx-series-formula">${DOMUtils.escapeHtml(series.formula || series.value || 'No formula')}</div>
                        </div>
                        <div class="wpcalx-series-actions">
                            <button type="button" class="button button-small wpcalx-edit-series" data-index="${index}" title="Edit Series">
                                <span class="dashicons dashicons-edit"></span>
                            </button>
                            <button type="button" class="button button-small wpcalx-delete-series" data-index="${index}" title="Delete Series">
                                <span class="dashicons dashicons-trash"></span>
                            </button>
                        </div>
                    </div>
                `;
            });
        }

        html += `
                    </div>
                </div>
            </div>
        `;

        previewContainer.innerHTML = html;

        // Render Chart.js chart
        this.renderChart(chartType, dataSource, width, height);

        // Attach event listeners
        this.attachChartPreviewEvents(previewContainer, modalBody);
    }

    /**
     * Render chart using Chart.js
     */
    renderChart(chartType, dataSource, width, height) {
        // Check if Chart.js is available
        if (typeof Chart === 'undefined') {
            console.warn('Chart.js not loaded');
            return;
        }

        const canvas = document.getElementById(`wpcalx-preview-canvas-${this.id}`);
        if (!canvas) return;

        // Destroy existing chart if any
        if (this.chartInstance) {
            this.chartInstance.destroy();
        }

        // Prepare chart data
        const labels = dataSource.map((s, i) => s.label || `Series ${i + 1}`);
        const datasets = [{
            label: 'Values',
            data: dataSource.map(s => {
                // If it's a number, use it directly; otherwise use 0 as placeholder
                const val = parseFloat(s.formula || s.value || '0');
                return isNaN(val) ? 0 : val;
            }),
            backgroundColor: dataSource.map(s => s.color || '#3498db'),
            borderColor: dataSource.map(s => s.borderColor || s.color || '#2980b9'),
            borderWidth: 2
        }];

        // Create chart
        this.chartInstance = new Chart(canvas, {
            type: chartType,
            data: {
                labels: labels,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: chartType === 'pie' || chartType === 'doughnut'
                    }
                }
            }
        });
    }

    /**
     * Attach event listeners for chart preview
     */
    attachChartPreviewEvents(previewContainer, modalBody) {
        // Add series button
        const addBtn = previewContainer.querySelector('.wpcalx-add-series');
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.openSeriesEditor(modalBody, -1, null);
            });
        }

        // Edit series buttons
        previewContainer.querySelectorAll('.wpcalx-edit-series').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                const series = this.config.dataSource[index];
                this.openSeriesEditor(modalBody, index, series);
            });
        });

        // Delete series buttons
        previewContainer.querySelectorAll('.wpcalx-delete-series').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                if (confirm(`Delete series "${this.config.dataSource[index].label || 'Unnamed'}"?`)) {
                    this.config.dataSource.splice(index, 1);
                    this.renderInteractiveChartPreview(modalBody, previewContainer);
                }
            });
        });
    }

    /**
     * Open series editor modal
     */
    openSeriesEditor(modalBody, index, series) {
        // Import ChartEditorModal dynamically
        import('../editor/ChartEditorModal.js').then(module => {
            const ChartEditorModal = module.ChartEditorModal;
            const editor = new ChartEditorModal();

            editor.open(series, index, (updatedSeries) => {
                if (index === -1) {
                    // Add new series
                    if (!this.config.dataSource) {
                        this.config.dataSource = [];
                    }
                    this.config.dataSource.push(updatedSeries);
                } else {
                    // Update existing series
                    this.config.dataSource[index] = updatedSeries;
                }

                // Re-render chart preview
                const previewContainer = modalBody.querySelector('[data-field-name="chartPreview"]');
                if (previewContainer) {
                    this.renderInteractiveChartPreview(modalBody, previewContainer);
                }
            });
        });
    }

    onUpdate(element, oldConfig, newConfig) {
        // Update title
        const title = element.querySelector('.wpcalx-component-title');
        if (title) {
            title.textContent = newConfig.label || 'Chart';
        }

        const preview = element.querySelector('.wpcalx-component-preview');
        if (preview) {
            // Update chart type icon
            const chartPreview = preview.querySelector('.wpcalx-chart-preview');
            if (chartPreview) {
                const chartType = newConfig.chartType || 'bar';
                const icon = chartPreview.querySelector('.dashicons');
                if (icon) {
                    icon.className = 'dashicons ' + this.getChartIcon(chartType);
                }
                const typeDiv = chartPreview.querySelector('div');
                if (typeDiv) {
                    typeDiv.textContent = `${chartType.toUpperCase()} Chart`;
                }
            }

            // Update data series count
            const infoDiv = preview.querySelector('.wpcalx-field-info');
            if (infoDiv) {
                const dataSources = newConfig.dataSource || [];
                infoDiv.textContent = `${dataSources.length} data series`;
            }
        }

        return true; // Handled update
    }

    getPreviewContent() {
        const label = this.buildLabel(this.config.label);
        const helpText = this.buildHelpText(this.config.helpText);
        const chartType = this.config.chartType || 'bar';
        const width = this.config.width || 400;
        const height = this.config.height || 300;
        const dataSource = this.config.dataSource || [];
        const labelsFormula = this.config.labelsFormula || '';

        // Build data attributes for Chart.js
        const chartData = {
            type: chartType,
            data: {
                labels: labelsFormula ? [] : dataSource.map(d => d.label),
                datasets: dataSource.map(series => ({
                    label: series.seriesLabel || series.label,
                    data: series.formula || series.value,
                    backgroundColor: series.color || '#3498db',
                    borderColor: series.borderColor || '#2980b9',
                    borderWidth: 1
                }))
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        };

        const chartHTML = `
            <div class="wpcalx-chart-wrapper">
                ${label}
                <div class="wpcalx-chart-container" style="width: ${width}px; height: ${height}px;">
                    <canvas data-chart-config='${JSON.stringify(chartData)}'></canvas>
                </div>
                ${helpText}
            </div>
        `;

        return chartHTML;
    }
}
