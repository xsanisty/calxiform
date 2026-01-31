/**
 * Advanced Components (Table, Chart)
 */

import { BaseComponent } from './BaseComponent.js';
import { DOMUtils } from '../utils/DOMUtils.js';
import { CellUtils } from '../utils/CellUtils.js';

/**
 * Table Component
 */
export class TableComponent extends BaseComponent {
    getType() {
        return 'table';
    }

    getCategory() {
        return 'advanced';
    }

    getGroup() {
        return 'Data Display';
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
                        type: 'button',
                        name: 'editTable',
                        label: 'Edit Table Content',
                        buttonText: 'Open Table Editor',
                        helpText: 'Click to edit cell content, formulas, and styles'
                    }
                ]
            }
        ];
    }

    getPreviewContent() {
        const label = this.buildLabel(this.config.label);
        const helpText = this.buildHelpText(this.config.helpText);
        const rows = this.config.rows || 3;
        const cols = this.config.cols || 3;
        const tableId = this.config.tableId || 'T1';
        const headers = this.config.headers || [];
        const cells = this.config.cells || {};

        // Build table headers
        let theadHTML = '<thead><tr>';
        for (let col = 0; col < cols; col++) {
            const colLetter = CellUtils.indexToColumn(col);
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
                const cellRef = `${tableId}_${CellUtils.getCellRef('A1', col, row)}`;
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
        return 'advanced';
    }

    getGroup() {
        return 'Data Display';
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
                title: 'Data Source',
                fields: [
                    {
                        type: 'data-series',
                        name: 'dataSource',
                        label: 'Data Series',
                        value: this.config.dataSource || [],
                        helpText: 'Define data series with labels and values/formulas'
                    },
                    {
                        type: 'text',
                        name: 'labelsFormula',
                        label: 'Labels Formula',
                        value: this.config.labelsFormula || '',
                        helpText: 'Formula to generate chart labels (optional)'
                    }
                ]
            }
        ];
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
