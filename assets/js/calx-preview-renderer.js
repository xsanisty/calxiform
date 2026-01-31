/**
 * Calx Preview Renderer
 * Handles generation of component preview HTML
 */

class CalxPreviewRenderer {
    render(component) {
        switch(component.type) {
            case 'text':
            case 'number':
            case 'currency':
                return `<input type="${component.type === 'text' ? 'text' : 'number'}" class="preview-input" placeholder="${this.escapeHtml(component.label)}" disabled>`;

            case 'date':
                return `<input type="date" class="preview-input" disabled>`;

            case 'slider':
                return `<input type="range" min="${component.min}" max="${component.max}" value="${component.value}" class="preview-input" disabled>
                        <div class="preview-value">${component.value}</div>`;

            case 'select':
                const selectOptions = component.options.map(opt =>
                    `<option value="${this.escapeHtml(opt.value)}">${this.escapeHtml(opt.label)}</option>`
                ).join('');
                return `<select class="preview-input" disabled>${selectOptions}</select>`;

            case 'radio':
                const radioOptions = component.options.map((opt, idx) =>
                    `<label class="preview-radio">
                        <input type="radio" name="preview_${component.id}" disabled ${idx === 0 ? 'checked' : ''}>
                        ${this.escapeHtml(opt.label)}
                    </label>`
                ).join('');
                return `<div class="preview-radio-group">${radioOptions}</div>`;

            case 'checkbox':
                return `<label class="preview-checkbox">
                            <input type="checkbox" disabled>
                            ${this.escapeHtml(component.label)}
                        </label>`;

            case 'result':
            case 'display':
                return `<div class="preview-result">
                            <strong>Formula:</strong> ${this.escapeHtml(component.formula || 'Not set')}
                        </div>`;

            case 'row':
                return this.getRowPreview(component);

            case 'section':
                return this.getSectionPreview(component);

            case 'heading':
                return `<${component.level} class="preview-heading">${this.escapeHtml(component.text)}</${component.level}>`;

            case 'paragraph':
                return `<p class="preview-paragraph">${this.escapeHtml(component.text)}</p>`;

            case 'divider':
                return `<hr class="preview-divider">`;

            case 'table':
                return this.getTablePreview(component);

            case 'chart':
                return this.getChartPreview(component);

            default:
                return `<div class="preview-generic">${this.escapeHtml(component.type)}</div>`;
        }
    }

    destroy(target) {
        // Cleanup any event listeners or resources if needed
        // Currently no cleanup needed for static HTML previews
    }

    getTablePreview(component) {
        const cols = component.columns || 3;
        const rows = component.rows || 3;
        const headers = component.headers || [];
        const showHeaders = component.showHeaders !== false;
        const baseCell = component.baseCell || 'A1';
        const cellData = component.cellData || {};

        let tableHtml = '<table class="preview-table-element">';

        // Generate headers
        if (showHeaders) {
            tableHtml += '<thead><tr>';
            for (let c = 0; c < cols; c++) {
                const headerText = headers[c] || `Col ${c + 1}`;
                const cellRef = this.getCellRef(baseCell, c, 0);
                const cellContent = cellData[cellRef] || '';
                const displayText = cellContent ? `${headerText}: ${this.escapeHtml(cellContent)}` : this.escapeHtml(headerText);
                tableHtml += `<th><div class="cell-ref">${cellRef}</div>${displayText}</th>`;
            }
            tableHtml += '</tr></thead>';
        }

        // Generate body rows
        tableHtml += '<tbody>';
        const startRow = showHeaders ? 1 : 0;
        for (let r = 0; r < rows; r++) {
            tableHtml += '<tr>';
            for (let c = 0; c < cols; c++) {
                const cellRef = this.getCellRef(baseCell, c, startRow + r);
                const cellContent = cellData[cellRef] || '';
                tableHtml += `<td><div class="cell-ref">${cellRef}</div>${cellContent ? this.escapeHtml(cellContent) : ''}</td>`;
            }
            tableHtml += '</tr>';
        }
        tableHtml += '</tbody></table>';

        return tableHtml;
    }

    getChartPreview(component) {
        const chartType = component.chartType || 'bar';
        const chartTitle = component.chartTitle || 'Chart Title';
        const width = component.width || 400;
        const height = component.height || 300;
        const dataSource = component.dataSource || 'manual';

        let previewHtml = `<div class="preview-chart" style="width: ${width}px; height: ${height}px; border: 2px solid #c3c4c7; border-radius: 4px; padding: 20px; background: #fff;">`;
        previewHtml += `<div style="text-align: center; font-weight: 600; margin-bottom: 10px;">${this.escapeHtml(chartTitle)}</div>`;
        previewHtml += `<div style="display: flex; align-items: flex-end; justify-content: space-around; height: calc(100% - 60px); padding: 10px; border-bottom: 2px solid #333;">`;

        if (dataSource === 'manual') {
            const labels = component.labels || ['Label 1', 'Label 2', 'Label 3'];
            const dataValues = component.dataValues || [10, 20, 30];
            const maxValue = Math.max(...dataValues, 1);

            if (chartType === 'pie' || chartType === 'doughnut') {
                // Pie/Doughnut preview
                previewHtml += `<div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">`;
                previewHtml += `<div style="width: 150px; height: 150px; border-radius: 50%; background: conic-gradient(#2271b1 0deg 120deg, #50c878 120deg 240deg, #f39c12 240deg 360deg); border: ${chartType === 'doughnut' ? '30px solid #fff' : 'none'};"></div>`;
                previewHtml += `</div>`;
            } else if (chartType === 'line') {
                // Line chart preview
                previewHtml += `<svg width="100%" height="100%" viewBox="0 0 300 200" style="overflow: visible;">`;
                previewHtml += `<polyline points="`;
                for (let i = 0; i < dataValues.length; i++) {
                    const x = (i / (dataValues.length - 1)) * 280 + 10;
                    const y = 190 - (dataValues[i] / maxValue) * 180;
                    previewHtml += `${x},${y} `;
                }
                previewHtml += `" fill="none" stroke="#2271b1" stroke-width="3"/>`;
                for (let i = 0; i < dataValues.length; i++) {
                    const x = (i / (dataValues.length - 1)) * 280 + 10;
                    const y = 190 - (dataValues[i] / maxValue) * 180;
                    previewHtml += `<circle cx="${x}" cy="${y}" r="4" fill="#2271b1"/>`;
                }
                previewHtml += `</svg>`;
            } else {
                // Bar chart preview
                for (let i = 0; i < dataValues.length; i++) {
                    const barHeight = (dataValues[i] / maxValue) * 100;
                    const colors = ['#2271b1', '#50c878', '#f39c12', '#e74c3c', '#9b59b6'];
                    const color = colors[i % colors.length];
                    previewHtml += `
                        <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px;">
                            <div style="font-size: 10px; font-weight: 600;">${dataValues[i]}</div>
                            <div style="width: 60%; background: ${color}; height: ${barHeight}%; min-height: 5px; border-radius: 4px 4px 0 0;"></div>
                            <div style="font-size: 11px; color: #666; margin-top: 5px;">${this.escapeHtml(labels[i])}</div>
                        </div>
                    `;
                }
            }
        } else {
            previewHtml += `<div style="width: 100%; text-align: center; color: #666; font-size: 12px;">Data from: ${this.escapeHtml(component.cellRange || 'Not specified')}</div>`;
        }

        previewHtml += `</div>`;
        previewHtml += `<div style="text-align: center; margin-top: 10px; font-size: 11px; color: #666;">Type: ${this.escapeHtml(chartType)}</div>`;
        previewHtml += `</div>`;

        return previewHtml;
    }

    getRowPreview(component) {
        const layoutPresets = this.getLayoutPresets();
        let preset = layoutPresets.find(p => p.value === component.layout);

        // Handle 'equal' layout - match based on columns
        if (!preset || component.layout === 'equal') {
            if (component.columns === 2) {
                preset = layoutPresets.find(p => p.value === '50-50');
            } else if (component.columns === 3) {
                preset = layoutPresets.find(p => p.value === '33-33-33');
            } else if (component.columns === 4) {
                preset = layoutPresets.find(p => p.value === '25-25-25-25');
            } else {
                preset = layoutPresets.find(p => p.value === 'equal');
            }
        }

        if (!preset) preset = layoutPresets[0];

        // Ensure children is properly structured as array of arrays
        if (!Array.isArray(component.children) || component.children.length === 0) {
            component.children = Array(component.columns || preset.columns).fill(null).map(() => []);
        }

        let columnsHtml = preset.widths.map((width, index) => {
            const columnChildren = component.children[index] || [];
            const childrenHtml = columnChildren.map(child => `
                <div class="wpcalx-row-child-component" data-child-id="${child.id}" data-parent-id="${component.id}" data-column-index="${index}" draggable="true">
                    <span class="dashicons dashicons-menu wpcalx-drag-handle" title="Drag to move"></span>
                    <span class="dashicons ${this.getComponentIcon(child.type)}"></span>
                    <span class="child-label">${this.escapeHtml(child.label)}</span>
                    <div class="child-actions">
                        <button type="button" class="button-icon edit-child-component" title="Edit">
                            <span class="dashicons dashicons-edit"></span>
                        </button>
                        <button type="button" class="button-icon delete-child-component" title="Delete">
                            <span class="dashicons dashicons-trash"></span>
                        </button>
                    </div>
                </div>
            `).join('');

            const emptyState = columnChildren.length === 0 ?
                '<div class="wpcalx-row-column-empty">Drop components here</div>' : '';

            return `
                <div class="wpcalx-row-column" style="width: ${width}%" data-column-index="${index}">
                    ${emptyState}
                    ${childrenHtml}
                </div>
            `;
        }).join('');

        return `
            <div class="preview-row-header">
                <strong>Layout:</strong> ${this.escapeHtml(preset.label)}
            </div>
            <div class="preview-row-columns">${columnsHtml}</div>
        `;
    }

    getSectionPreview(component) {
        const children = component.children || [];
        const title = component.title || '';
        const bgColor = component.bgColor || '#f9f9f9';
        const showBorder = component.showBorder !== false;

        const childrenHtml = children.map(child => `
            <div class="wpcalx-section-child-component" data-child-id="${child.id}" data-parent-id="${component.id}" draggable="true">
                <span class="dashicons dashicons-menu wpcalx-drag-handle" title="Drag to move"></span>
                <span class="dashicons ${this.getComponentIcon(child.type)}"></span>
                <span class="child-label">${this.escapeHtml(child.label)}</span>
                <div class="child-actions">
                    <button type="button" class="button-icon edit-child-component" title="Edit">
                        <span class="dashicons dashicons-edit"></span>
                    </button>
                    <button type="button" class="button-icon delete-child-component" title="Delete">
                        <span class="dashicons dashicons-trash"></span>
                    </button>
                </div>
            </div>
        `).join('');

        const emptyState = children.length === 0 ?
            '<div class="wpcalx-section-empty">Drop components here</div>' : '';

        const borderStyle = showBorder ? 'border: 1px solid #ddd;' : '';

        return `
            ${title ? `<div class="preview-section-header"><strong>${this.escapeHtml(title)}</strong></div>` : ''}
            <div class="wpcalx-section-drop-zone" style="background: ${this.escapeHtml(bgColor)}; ${borderStyle} min-height: 60px; padding: 10px; border-radius: 4px;">
                ${emptyState}
                ${childrenHtml}
            </div>
        `;
    }

    getLayoutPresets() {
        return [
            { value: 'equal', label: 'Equal Width', columns: 1, widths: [100] },
            { value: '50-50', label: '2 Columns (50/50)', columns: 2, widths: [50, 50] },
            { value: '67-33', label: '2 Columns (67/33)', columns: 2, widths: [67, 33] },
            { value: '33-67', label: '2 Columns (33/67)', columns: 2, widths: [33, 67] },
            { value: '75-25', label: '2 Columns (75/25)', columns: 2, widths: [75, 25] },
            { value: '25-75', label: '2 Columns (25/75)', columns: 2, widths: [25, 75] },
            { value: '33-33-33', label: '3 Columns (33/33/33)', columns: 3, widths: [33, 34, 33] },
            { value: '50-25-25', label: '3 Columns (50/25/25)', columns: 3, widths: [50, 25, 25] },
            { value: '25-50-25', label: '3 Columns (25/50/25)', columns: 3, widths: [25, 50, 25] },
            { value: '25-25-50', label: '3 Columns (25/25/50)', columns: 3, widths: [25, 25, 50] },
            { value: '25-25-25-25', label: '4 Columns (25/25/25/25)', columns: 4, widths: [25, 25, 25, 25] }
        ];
    }

    // Utility functions
    escapeHtml(text) {
        if (!text) return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return String(text).replace(/[&<>"']/g, function(m) { return map[m]; });
    }

    getComponentIcon(type) {
        const icons = {
            text: 'dashicons-edit',
            number: 'dashicons-calculator',
            currency: 'dashicons-money-alt',
            date: 'dashicons-calendar-alt',
            slider: 'dashicons-leftright',
            select: 'dashicons-menu-alt',
            radio: 'dashicons-marker',
            checkbox: 'dashicons-yes',
            result: 'dashicons-chart-bar',
            display: 'dashicons-visibility',
            row: 'dashicons-columns',
            section: 'dashicons-grid-view',
            heading: 'dashicons-editor-textcolor',
            paragraph: 'dashicons-text',
            divider: 'dashicons-minus',
            table: 'dashicons-grid-view'
        };
        return icons[type] || 'dashicons-admin-generic';
    }

    getColumnLetter(index) {
        let letter = '';
        while (index >= 0) {
            letter = String.fromCharCode(65 + (index % 26)) + letter;
            index = Math.floor(index / 26) - 1;
        }
        return letter;
    }

    parseCellRef(cellRef) {
        const match = cellRef.match(/^([A-Z]+)(\d+)$/);
        if (!match) return { col: 0, row: 1 };

        const letters = match[1];
        const row = parseInt(match[2]);

        let col = 0;
        for (let i = 0; i < letters.length; i++) {
            col = col * 26 + (letters.charCodeAt(i) - 64);
        }
        col -= 1; // Convert to 0-based index

        return { col, row };
    }

    getCellRef(baseCell, colOffset, rowOffset) {
        const base = this.parseCellRef(baseCell);
        const col = base.col + colOffset;
        const row = base.row + rowOffset;
        return this.getColumnLetter(col) + row;
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CalxPreviewRenderer;
} else if (typeof window !== 'undefined') {
    window.CalxPreviewRenderer = CalxPreviewRenderer;
}