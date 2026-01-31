/**
 * Visual Calculator Builder for WPCalx
 */

(function($) {
    'use strict';

    let componentCounter = 0;
    let builderData = {
        components: []
    };

    $(document).ready(function() {
        initBuilder();
        loadExistingConfig();
    });

    function initBuilder() {
        initDragAndDrop();
        initToolbarActions();
        initSaveConfig();
    }

    /**
     * Load existing configuration
     */
    function loadExistingConfig() {
        const configText = $('#wpcalx-calculator-config').val();
        if (configText && configText.trim() && configText !== '{}') {
            try {
                const config = JSON.parse(configText);
                if (config.components && config.components.length > 0) {
                    builderData = config;

                    // Update component counter to avoid ID conflicts
                    updateComponentCounter(builderData.components);

                    renderComponents();
                }
            } catch (e) {
                console.error('Failed to parse config:', e);
            }
        }
    }

    /**
     * Update component counter based on existing components
     */
    function updateComponentCounter(components) {
        components.forEach(component => {
            // Extract numeric ID from component.id (e.g., "component_5" -> 5)
            const match = component.id.match(/component_(\d+)/);
            if (match) {
                const num = parseInt(match[1]);
                if (num > componentCounter) {
                    componentCounter = num;
                }
            }

            // Recursively check children
            if (component.type === 'row' && Array.isArray(component.children)) {
                component.children.forEach(column => {
                    if (Array.isArray(column)) {
                        updateComponentCounter(column);
                    }
                });
            } else if (component.type === 'section' && Array.isArray(component.children)) {
                updateComponentCounter(component.children);
            }
        });
    }

    /**
     * Render all components from data
     */
    function renderComponents() {
        const $dropZone = $('#wpcalx-canvas-drop-zone');
        $dropZone.empty();

        builderData.components.forEach(component => {
            const $element = createComponentElement(component);
            $dropZone.append($element);
        });
    }

    /**
     * Initialize drag and drop
     */
    function initDragAndDrop() {
        const dropZone = document.getElementById('wpcalx-canvas-drop-zone');
        const componentItems = document.querySelectorAll('.wpcalx-component-item');

        // Add drag start event to all component types
        componentItems.forEach(item => {
            item.addEventListener('dragstart', function(e) {
                e.dataTransfer.effectAllowed = 'copy';
                e.dataTransfer.setData('componentType', this.dataset.type);
                this.classList.add('dragging');
            });

            item.addEventListener('dragend', function(e) {
                this.classList.remove('dragging');
            });
        });

        // Drop zone events
        dropZone.addEventListener('dragover', function(e) {
            e.preventDefault();

            // Check if dragging a child component or a new component from drawer
            const draggingChild = document.querySelector('.dragging-child');
            if (draggingChild) {
                e.dataTransfer.dropEffect = 'move';
            } else {
                e.dataTransfer.dropEffect = 'copy';
            }

            this.classList.add('drag-over');
        });

        dropZone.addEventListener('dragleave', function(e) {
            if (e.target === this) {
                this.classList.remove('drag-over');
            }
        });

        dropZone.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');

            const componentType = e.dataTransfer.getData('componentType');
            const childId = e.dataTransfer.getData('childId');
            const sourceParentId = e.dataTransfer.getData('sourceParentId');
            const sourceColumnIndex = e.dataTransfer.getData('sourceColumnIndex');
            const componentId = e.dataTransfer.getData('componentId');

            console.log('Main canvas drop:', { componentType, childId, sourceParentId, sourceColumnIndex, componentId });

            // Skip if this is a canvas component reorder (handled by component drop handlers)
            if (componentId) {
                return;
            }

            // Adding new component from drawer
            if (componentType) {
                addComponentToCanvas(componentType);
            }
            // Moving child component to canvas
            else if (childId && sourceParentId) {
                moveChildToCanvas(childId, sourceParentId, sourceColumnIndex);
            }
        });
    }

    /**
     * Initialize drop zone for row columns
     */
    function initRowDropZones($rowElement, parentComponentId) {
        const dropZones = $rowElement.find('.wpcalx-row-column');

        dropZones.each(function() {
            const columnIndex = $(this).data('column-index');
            const dropZone = this;

            dropZone.addEventListener('dragover', function(e) {
                e.preventDefault();

                // Check if a child from THIS row is being dragged
                const draggingChild = document.querySelector('.dragging-child');
                if (draggingChild) {
                    const $draggingChild = $(draggingChild);
                    const dragSourceParentId = $draggingChild.data('parent-id');

                    // If dragging FROM this row's column
                    if (dragSourceParentId === parentComponentId) {
                        const dragSourceColumnIndex = $draggingChild.data('column-index');
                        // If dropping into a DIFFERENT column of the same row, accept the drop
                        if (String(dragSourceColumnIndex) !== String(columnIndex)) {
                            e.stopPropagation();
                            $(this).addClass('drag-over-column');
                            return;
                        }
                        // Same column - check if it's a reorder (only if there are other children)
                        const columnChildren = $(this).find('.wpcalx-row-child-component').length;
                        if (columnChildren <= 1) {
                            // Only one child (the one being dragged) - allow bubble to main canvas
                            return;
                        }
                        // Multiple children - this will be handled by child dragover for reordering
                        return;
                    }
                }

                // For external sources (drawer, canvas, other rows/sections), always accept
                e.stopPropagation();
                const draggingComponent = document.querySelector('.wpcalx-canvas-component.dragging');
                e.dataTransfer.dropEffect = (draggingChild || draggingComponent) ? 'move' : 'copy';
                $(this).addClass('drag-over-column');
            });

            dropZone.addEventListener('dragleave', function(e) {
                e.stopPropagation();
                if (!this.contains(e.relatedTarget)) {
                    $(this).removeClass('drag-over-column');
                }
            });

            dropZone.addEventListener('drop', function(e) {
                e.preventDefault();
                $(this).removeClass('drag-over-column');

                const componentType = e.dataTransfer.getData('componentType');
                const childId = e.dataTransfer.getData('childId');
                const sourceParentId = e.dataTransfer.getData('sourceParentId');
                const sourceColumnIndex = e.dataTransfer.getData('sourceColumnIndex');
                const componentId = e.dataTransfer.getData('componentId');

                console.log('Row drop:', { componentType, childId, sourceParentId, sourceColumnIndex, componentId, targetParentId: parentComponentId, targetColumnIndex: columnIndex });

                // If a child from THIS row is being dragged to the same column, skip (let it bubble)
                if (childId && sourceParentId === parentComponentId && String(sourceColumnIndex) === String(columnIndex)) {
                    // Don't stop propagation - might be moving to main canvas
                    return;
                }

                e.stopPropagation();

                // Adding new component from drawer
                if (componentType && componentType !== 'row' && componentType !== 'section') {
                    addComponentToRow(parentComponentId, columnIndex, componentType);
                }
                // Moving canvas component into row
                else if (componentId) {
                    // Prevent moving a component into itself or its children
                    if (componentId !== parentComponentId) {
                        moveCanvasComponentToRow(componentId, parentComponentId, columnIndex);
                    }
                }
                // Moving existing child component (from different row/section or different column)
                else if (childId) {
                    moveChildComponent(childId, sourceParentId, sourceColumnIndex, parentComponentId, columnIndex, 'row');
                }
            });
        });
    }

    /**
     * Initialize drop zone for section
     */
    function initSectionDropZone($sectionElement, parentComponentId) {
        const dropZone = $sectionElement.find('.wpcalx-section-drop-zone')[0];
        if (!dropZone) return;

        dropZone.addEventListener('dragover', function(e) {
            e.preventDefault();

            // Check if a child from THIS section is being dragged
            const draggingChild = document.querySelector('.dragging-child');
            if (draggingChild) {
                const $draggingChild = $(draggingChild);
                const dragSourceParentId = $draggingChild.data('parent-id');

                // If dragging FROM this section
                if (dragSourceParentId === parentComponentId) {
                    // Check if there are other children for reordering
                    const sectionChildren = $(this).find('.wpcalx-section-child-component').length;
                    if (sectionChildren <= 1) {
                        // Only one child (the one being dragged) - allow bubble to main canvas
                        return;
                    }
                    // Multiple children - this will be handled by child dragover for reordering
                    return;
                }
            }

            // For external sources (drawer, canvas, other rows/sections), always accept
            e.stopPropagation();
            const draggingComponent = document.querySelector('.wpcalx-canvas-component.dragging');
            e.dataTransfer.dropEffect = (draggingChild || draggingComponent) ? 'move' : 'copy';
            $(this).addClass('drag-over-section');
        });

        dropZone.addEventListener('dragleave', function(e) {
            e.stopPropagation();
            if (!this.contains(e.relatedTarget)) {
                $(this).removeClass('drag-over-section');
            }
        });

        dropZone.addEventListener('drop', function(e) {
            e.preventDefault();
            $(this).removeClass('drag-over-section');

            const componentType = e.dataTransfer.getData('componentType');
            const childId = e.dataTransfer.getData('childId');
            const sourceParentId = e.dataTransfer.getData('sourceParentId');
            const sourceColumnIndex = e.dataTransfer.getData('sourceColumnIndex');
            const componentId = e.dataTransfer.getData('componentId');

            console.log('Section drop:', { componentType, childId, sourceParentId, sourceColumnIndex, componentId, targetParentId: parentComponentId });

            // If a child from THIS section is being dragged, skip (let it bubble to main canvas)
            if (childId && sourceParentId === parentComponentId) {
                // Don't stop propagation - might be moving to main canvas
                return;
            }

            e.stopPropagation();

            // Adding new component from drawer
            if (componentType && componentType !== 'row' && componentType !== 'section') {
                addComponentToSection(parentComponentId, componentType);
            }
            // Moving canvas component into section
            else if (componentId) {
                moveCanvasComponentToSection(componentId, parentComponentId);
            }
            // Moving existing child component
            else if (childId) {
                moveChildComponent(childId, sourceParentId, sourceColumnIndex, parentComponentId, null, 'section');
            }
        });
    }

    /**
     * Add component to canvas
     */
    function addComponentToCanvas(type) {
        $('.wpcalx-canvas-empty').remove();

        componentCounter++;
        const component = createComponentData(type, componentCounter);
        builderData.components.push(component);

        const $element = createComponentElement(component);
        $('#wpcalx-canvas-drop-zone').append($element);
    }

    /**
     * Add component to row column
     */
    function addComponentToRow(rowComponentId, columnIndex, componentType) {
        // Find the row component (could be nested)
        const result = findComponentRecursive(rowComponentId, builderData.components);
        const rowComponent = result ? result.component : builderData.components.find(c => c.id === rowComponentId);
        if (!rowComponent || !rowComponent.children) return;

        componentCounter++;
        const newComponent = createComponentData(componentType, componentCounter);

        // Ensure children array has arrays for each column
        if (!Array.isArray(rowComponent.children[columnIndex])) {
            rowComponent.children[columnIndex] = [];
        }

        rowComponent.children[columnIndex].push(newComponent);
        renderComponents();
    }

    /**
     * Add component to section
     */
    function addComponentToSection(sectionComponentId, componentType) {
        // Find the section component (could be nested)
        const result = findComponentRecursive(sectionComponentId, builderData.components);
        const sectionComponent = result ? result.component : builderData.components.find(c => c.id === sectionComponentId);
        if (!sectionComponent) return;

        componentCounter++;
        const newComponent = createComponentData(componentType, componentCounter);

        // Ensure children array exists
        if (!Array.isArray(sectionComponent.children)) {
            sectionComponent.children = [];
        }

        sectionComponent.children.push(newComponent);
        renderComponents();
    }

    /**
     * Find a component by ID recursively in the component tree
     * Returns { component, parent, columnIndex } or null
     */
    function findComponentRecursive(componentId, components, parent = null, columnIndex = null) {
        for (let i = 0; i < components.length; i++) {
            const comp = components[i];
            if (comp.id === componentId) {
                return { component: comp, parent, columnIndex, index: i, array: components };
            }
            // Search in row children (array of arrays)
            if (comp.type === 'row' && Array.isArray(comp.children)) {
                for (let colIdx = 0; colIdx < comp.children.length; colIdx++) {
                    const column = comp.children[colIdx];
                    if (Array.isArray(column)) {
                        const found = findComponentRecursive(componentId, column, comp, colIdx);
                        if (found) return found;
                    }
                }
            }
            // Search in section children (flat array)
            if (comp.type === 'section' && Array.isArray(comp.children)) {
                const found = findComponentRecursive(componentId, comp.children, comp, null);
                if (found) return found;
            }
        }
        return null;
    }

    /**
     * Remove a component from its current location
     */
    function removeComponentFromLocation(componentId) {
        // First check if it's in the main canvas
        const mainIndex = builderData.components.findIndex(c => c.id === componentId);
        if (mainIndex !== -1) {
            return builderData.components.splice(mainIndex, 1)[0];
        }

        // Search recursively
        const found = findComponentRecursive(componentId, builderData.components);
        if (found && found.array) {
            return found.array.splice(found.index, 1)[0];
        }

        return null;
    }

    /**
     * Move child component between containers (row to row, row to section, section to row, etc.)
     */
    function moveChildComponent(childId, sourceParentId, sourceColumnIndex, targetParentId, targetColumnIndex, targetType) {
        // Prevent moving a component into itself
        if (childId === targetParentId) return;

        // Remove the child from its source location
        const childComponent = removeComponentFromLocation(childId);
        if (!childComponent) return;

        // Find the target parent
        const targetResult = findComponentRecursive(targetParentId, builderData.components);
        let targetParent = targetResult ? targetResult.component : builderData.components.find(c => c.id === targetParentId);

        if (!targetParent) {
            // If target not found, re-add to canvas as fallback
            builderData.components.push(childComponent);
            renderComponents();
            return;
        }

        // Add to target
        if (targetType === 'row' && targetColumnIndex !== null && targetColumnIndex !== undefined) {
            if (!Array.isArray(targetParent.children)) {
                targetParent.children = [];
            }
            if (!Array.isArray(targetParent.children[targetColumnIndex])) {
                targetParent.children[targetColumnIndex] = [];
            }
            targetParent.children[targetColumnIndex].push(childComponent);
        } else if (targetType === 'section') {
            if (!Array.isArray(targetParent.children)) {
                targetParent.children = [];
            }
            targetParent.children.push(childComponent);
        }

        renderComponents();
    }

    /**
     * Move child component from row/section to main canvas
     */
    function moveChildToCanvas(childId, sourceParentId, sourceColumnIndex) {
        // Remove the child from its source location using the helper
        const childComponent = removeComponentFromLocation(childId);
        if (!childComponent) return;

        // Add to canvas
        builderData.components.push(childComponent);
        renderComponents();
    }

    /**
     * Move component into row column (from canvas, other row, or section)
     */
    function moveCanvasComponentToRow(componentId, targetRowId, targetColumnIndex) {
        // Prevent moving a row/section into itself or its children
        if (componentId === targetRowId) return;

        // Check if target row is inside the component being moved (prevent circular nesting)
        const movingComponent = findComponentRecursive(componentId, builderData.components);
        if (movingComponent && movingComponent.component) {
            const targetInMoving = findComponentRecursive(targetRowId,
                movingComponent.component.children ?
                    (movingComponent.component.type === 'row' ? movingComponent.component.children.flat() : movingComponent.component.children)
                    : []
            );
            if (targetInMoving) return; // Prevent circular reference
        }

        // Remove component from its current location
        const component = removeComponentFromLocation(componentId);
        if (!component) return;

        // Find target row (it might be nested)
        const targetResult = findComponentRecursive(targetRowId, builderData.components);
        const targetRow = targetResult ? targetResult.component : builderData.components.find(c => c.id === targetRowId);

        if (!targetRow || targetRow.type !== 'row') {
            // Re-add to canvas if target not found
            builderData.components.push(component);
            renderComponents();
            return;
        }

        // Ensure children array has arrays for each column
        if (!Array.isArray(targetRow.children)) {
            targetRow.children = [];
        }
        if (!Array.isArray(targetRow.children[targetColumnIndex])) {
            targetRow.children[targetColumnIndex] = [];
        }

        targetRow.children[targetColumnIndex].push(component);
        renderComponents();
    }

    /**
     * Move component into section (from canvas, row, or other section)
     */
    function moveCanvasComponentToSection(componentId, targetSectionId) {
        // Prevent moving a section into itself
        if (componentId === targetSectionId) return;

        // Check if target section is inside the component being moved (prevent circular nesting)
        const movingComponent = findComponentRecursive(componentId, builderData.components);
        if (movingComponent && movingComponent.component) {
            const targetInMoving = findComponentRecursive(targetSectionId,
                movingComponent.component.children ?
                    (movingComponent.component.type === 'row' ? movingComponent.component.children.flat() : movingComponent.component.children)
                    : []
            );
            if (targetInMoving) return; // Prevent circular reference
        }

        // Remove component from its current location
        const component = removeComponentFromLocation(componentId);
        if (!component) return;

        // Find target section (it might be nested)
        const targetResult = findComponentRecursive(targetSectionId, builderData.components);
        const targetSection = targetResult ? targetResult.component : builderData.components.find(c => c.id === targetSectionId);

        if (!targetSection || targetSection.type !== 'section') {
            // Re-add to canvas if target not found
            builderData.components.push(component);
            renderComponents();
            return;
        }

        // Ensure children array exists
        if (!Array.isArray(targetSection.children)) {
            targetSection.children = [];
        }

        targetSection.children.push(component);
        renderComponents();
    }

    /**
     * Convert column index to letter (0=A, 1=B, 25=Z, 26=AA, etc.)
     */
    function getColumnLetter(index) {
        let letter = '';
        while (index >= 0) {
            letter = String.fromCharCode(65 + (index % 26)) + letter;
            index = Math.floor(index / 26) - 1;
        }
        return letter;
    }

    /**
     * Parse cell reference to get column and row (e.g., "B5" -> {col: 1, row: 5})
     */
    function parseCellRef(cellRef) {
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

    /**
     * Get cell reference from base cell and offset
     */
    function getCellRef(baseCell, colOffset, rowOffset) {
        const base = parseCellRef(baseCell);
        const col = base.col + colOffset;
        const row = base.row + rowOffset;
        return getColumnLetter(col) + row;
    }

    /**
     * Generate table preview HTML
     */
    function getTablePreview(component) {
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
                const cellRef = getCellRef(baseCell, c, 0);
                const cellContent = cellData[cellRef] || '';
                const displayText = cellContent ? `${headerText}: ${escapeHtml(cellContent)}` : escapeHtml(headerText);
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
                const cellRef = getCellRef(baseCell, c, startRow + r);
                const cellContent = cellData[cellRef] || '';
                tableHtml += `<td><div class="cell-ref">${cellRef}</div>${cellContent ? escapeHtml(cellContent) : ''}</td>`;
            }
            tableHtml += '</tr>';
        }
        tableHtml += '</tbody></table>';

        return tableHtml;
    }

    /**
     * Get chart preview HTML
     */
    function getChartPreview(component) {
        const chartType = component.chartType || 'bar';
        const chartTitle = component.chartTitle || 'Chart Title';
        const width = component.width || 400;
        const height = component.height || 300;
        const dataSource = component.dataSource || 'manual';

        let previewHtml = `<div class="preview-chart" style="width: ${width}px; height: ${height}px; border: 2px solid #c3c4c7; border-radius: 4px; padding: 20px; background: #fff;">`;
        previewHtml += `<div style="text-align: center; font-weight: 600; margin-bottom: 10px;">${escapeHtml(chartTitle)}</div>`;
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
                            <div style="font-size: 11px; color: #666; margin-top: 5px;">${escapeHtml(labels[i])}</div>
                        </div>
                    `;
                }
            }
        } else {
            previewHtml += `<div style="width: 100%; text-align: center; color: #666; font-size: 12px;">Data from: ${escapeHtml(component.cellRange || 'Not specified')}</div>`;
        }

        previewHtml += `</div>`;
        previewHtml += `<div style="text-align: center; margin-top: 10px; font-size: 11px; color: #666;">Type: ${escapeHtml(chartType)}</div>`;
        previewHtml += `</div>`;

        return previewHtml;
    }

    /**
     * Create component data object
     */
    function createComponentData(type, id) {
        const baseData = {
            id: 'component_' + id,
            type: type,
            label: getDefaultLabel(type),
            name: 'field_' + id
        };

        // Add type-specific properties
        switch(type) {
            case 'number':
            case 'currency':
                baseData.min = 0;
                baseData.max = 1000000;
                baseData.step = 1;
                baseData.value = 0;
                break;
            case 'slider':
                baseData.min = 0;
                baseData.max = 100;
                baseData.step = 1;
                baseData.value = 50;
                break;
            case 'select':
            case 'radio':
                baseData.options = [
                    { label: 'Option 1', value: '1' },
                    { label: 'Option 2', value: '2' }
                ];
                baseData.value = '1';
                break;
            case 'checkbox':
                baseData.value = false;
                break;
            case 'date':
                baseData.value = '';
                baseData.format = 'YYYY-MM-DD';
                break;
            case 'result':
            case 'display':
                baseData.formula = '';
                baseData.format = '';
                break;
            case 'row':
                baseData.columns = 2;
                baseData.layout = '50-50'; // Default preset
                baseData.children = [];
                break;
            case 'section':
                baseData.children = [];
                break;
            case 'heading':
                baseData.text = 'Section Heading';
                baseData.level = 'h3';
                break;
            case 'paragraph':
                baseData.text = 'Description text goes here';
                break;
            case 'table':
                baseData.rows = 3;
                baseData.columns = 3;
                baseData.baseCell = 'A1'; // Starting cell address
                baseData.headers = ['Column 1', 'Column 2', 'Column 3'];
                baseData.cellData = {}; // Stores formulas/values for each cell
                baseData.showHeaders = true;
                break;

            case 'chart':
                baseData.chartType = 'bar'; // bar, line, pie, doughnut
                baseData.dataSource = 'manual'; // manual or cell-range
                baseData.chartTitle = 'Chart Title';
                baseData.labels = ['Label 1', 'Label 2', 'Label 3'];
                baseData.dataValues = [10, 20, 30];
                baseData.cellRange = ''; // For cell-range data source (e.g., A1:A10)
                baseData.showLegend = true;
                baseData.width = 400;
                baseData.height = 300;
                break;
        }

        return baseData;
    }

    /**
     * Get default label for component type
     */
    function getDefaultLabel(type) {
        const labels = {
            text: 'Text Field',
            number: 'Number Field',
            currency: 'Currency Field',
            date: 'Date Field',
            slider: 'Slider',
            select: 'Select Field',
            radio: 'Radio Buttons',
            checkbox: 'Checkbox',
            result: 'Result',
            display: 'Display',
            row: 'Row',
            section: 'Section',
            heading: 'Heading',
            paragraph: 'Paragraph',
            divider: 'Divider',
            table: 'Table'
        };
        return labels[type] || 'Component';
    }

    /**
     * Create component DOM element
     */
    function createComponentElement(component) {
        const $wrapper = $('<div>')
            .addClass('wpcalx-canvas-component')
            .attr('data-component-id', component.id)
            .attr('draggable', 'true');

        const $header = $('<div>')
            .addClass('wpcalx-component-header')
            .html(`
                <div class="wpcalx-component-title">
                    <span class="dashicons dashicons-menu wpcalx-drag-handle" title="Drag to reorder"></span>
                    <span class="dashicons ${getComponentIcon(component.type)}"></span>
                    <strong>${escapeHtml(component.label)}</strong>
                    <small>${component.type}</small>
                </div>
                <div class="wpcalx-component-actions">
                    <button type="button" class="button-icon wpcalx-edit-component" data-id="${component.id}" title="Edit">
                        <span class="dashicons dashicons-edit"></span>
                    </button>
                    <button type="button" class="button-icon wpcalx-delete-component" data-id="${component.id}" title="Delete">
                        <span class="dashicons dashicons-trash"></span>
                    </button>
                </div>
            `);

        const $preview = $('<div>')
            .addClass('wpcalx-component-preview')
            .html(getComponentPreview(component));

        $wrapper.append($header, $preview);

        // Add event handlers
        $wrapper.find('.wpcalx-edit-component').on('click', function() {
            editComponent(component.id);
        });

        $wrapper.find('.wpcalx-delete-component').on('click', function() {
            deleteComponent(component.id);
        });

        // Add drag handlers for reordering
        $wrapper[0].addEventListener('dragstart', function(e) {
            e.stopPropagation();
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('componentId', component.id);
            $(this).addClass('dragging');
        });

        $wrapper[0].addEventListener('dragend', function(e) {
            $(this).removeClass('dragging');
            $('.wpcalx-canvas-component').removeClass('drag-over-top drag-over-bottom');
        });

        $wrapper[0].addEventListener('dragover', function(e) {
            e.preventDefault();

            // Don't interfere if dragging a child component - let inner drop zones handle it
            const draggingChild = document.querySelector('.dragging-child');
            if (draggingChild) {
                return; // Don't stop propagation, let it bubble or be handled by inner zones
            }

            e.stopPropagation();

            const draggingComponent = document.querySelector('.wpcalx-canvas-component.dragging');
            if (!draggingComponent || draggingComponent === this) return;

            const rect = this.getBoundingClientRect();
            const midpoint = rect.top + rect.height / 2;

            // Remove all drag-over classes first
            $('.wpcalx-canvas-component').removeClass('drag-over-top drag-over-bottom');

            // Add appropriate class based on mouse position
            if (e.clientY < midpoint) {
                $(this).addClass('drag-over-top');
            } else {
                $(this).addClass('drag-over-bottom');
            }
        });

        $wrapper[0].addEventListener('dragleave', function(e) {
            if (!this.contains(e.relatedTarget)) {
                $(this).removeClass('drag-over-top drag-over-bottom');
            }
        });

        $wrapper[0].addEventListener('drop', function(e) {
            e.preventDefault();

            // Check if this is a child component drop - if so, let inner drop zones handle it
            const childId = e.dataTransfer.getData('childId');
            if (childId) {
                // Don't stop propagation for child drops - inner zones should handle
                return;
            }

            e.stopPropagation();

            const draggedId = e.dataTransfer.getData('componentId');
            if (!draggedId) return;

            const targetId = component.id;
            if (draggedId === targetId) return;

            const rect = this.getBoundingClientRect();
            const midpoint = rect.top + rect.height / 2;
            const insertBefore = e.clientY < midpoint;

            reorderComponent(draggedId, targetId, insertBefore);

            $(this).removeClass('drag-over-top drag-over-bottom');
        });

        // Initialize row drop zones if this is a row component
        if (component.type === 'row') {
            setTimeout(() => initRowDropZones($wrapper, component.id), 0);
        }

        // Initialize section drop zone if this is a section component
        if (component.type === 'section') {
            setTimeout(() => initSectionDropZone($wrapper, component.id), 0);
        }

        // Add delete child component handler for rows
        $wrapper.find('.wpcalx-row-child-component .delete-child-component').on('click', function(e) {
            e.stopPropagation();
            const $childComponent = $(this).closest('.wpcalx-row-child-component');
            const childId = $childComponent.data('child-id');
            const childLabel = $childComponent.find('.child-label').text().trim();

            if (confirm(`Delete "${childLabel}"?`)) {
                // Find and remove the child component
                if (component.children) {
                    component.children.forEach(column => {
                        if (Array.isArray(column)) {
                            const childIndex = column.findIndex(c => c.id === childId);
                            if (childIndex !== -1) {
                                column.splice(childIndex, 1);
                            }
                        }
                    });
                    renderComponents();
                }
            }
        });

        // Add edit child component handler for rows
        $wrapper.find('.wpcalx-row-child-component .edit-child-component').on('click', function(e) {
            e.stopPropagation();
            const $childComponent = $(this).closest('.wpcalx-row-child-component');
            const childId = $childComponent.data('child-id');

            // Find the child component
            let childComponent = null;
            if (component.children) {
                component.children.forEach(column => {
                    if (Array.isArray(column)) {
                        const found = column.find(c => c.id === childId);
                        if (found) childComponent = found;
                    }
                });
            }

            if (childComponent) {
                openEditModal(childComponent);
            }
        });

        // Add delete child component handler for sections
        $wrapper.find('.wpcalx-section-child-component .delete-child-component').on('click', function(e) {
            e.stopPropagation();
            const $childComponent = $(this).closest('.wpcalx-section-child-component');
            const childId = $childComponent.data('child-id');
            const childLabel = $childComponent.find('.child-label').text().trim();

            if (confirm(`Delete "${childLabel}"?`)) {
                // Find and remove the child component
                if (Array.isArray(component.children)) {
                    const childIndex = component.children.findIndex(c => c.id === childId);
                    if (childIndex !== -1) {
                        component.children.splice(childIndex, 1);
                        renderComponents();
                    }
                }
            }
        });

        // Add edit child component handler for sections
        $wrapper.find('.wpcalx-section-child-component .edit-child-component').on('click', function(e) {
            e.stopPropagation();
            const $childComponent = $(this).closest('.wpcalx-section-child-component');
            const childId = $childComponent.data('child-id');

            // Find the child component
            const childComponent = component.children?.find(c => c.id === childId);

            if (childComponent) {
                openEditModal(childComponent);
            }
        });

        // Add drag handlers for row child components
        $wrapper.find('.wpcalx-row-child-component').each(function() {
            const $childEl = $(this);
            const childEl = this;

            childEl.addEventListener('dragstart', function(e) {
                e.stopPropagation();
                const childId = $childEl.data('child-id');
                const parentId = $childEl.data('parent-id');
                const columnIndex = $childEl.data('column-index');

                console.log('Row child dragstart:', { childId, parentId, columnIndex });

                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('childId', childId);
                e.dataTransfer.setData('sourceParentId', parentId);
                e.dataTransfer.setData('sourceColumnIndex', columnIndex);
                e.dataTransfer.setData('sourceType', 'row');
                $(this).addClass('dragging-child');
            });

            childEl.addEventListener('dragend', function(e) {
                $(this).removeClass('dragging-child');
                $('.wpcalx-row-child-component').removeClass('drag-over-top drag-over-bottom');
            });

            childEl.addEventListener('dragover', function(e) {
                const draggingChild = document.querySelector('.dragging-child');
                const draggingComponent = document.querySelector('.wpcalx-canvas-component.dragging');

                // Handle dragging a child component
                if (draggingChild && draggingChild !== this) {
                    e.preventDefault();
                    e.stopPropagation();

                    const $draggingChild = $(draggingChild);
                    const dragSourceParentId = $draggingChild.data('parent-id');
                    const dragSourceColumnIndex = $draggingChild.data('column-index');
                    const dragSourceType = $draggingChild.hasClass('wpcalx-row-child-component') ? 'row' : 'section';

                    const targetParentId = $childEl.data('parent-id');
                    const targetColumnIndex = $childEl.data('column-index');

                    // Show reordering UI if within the same row column
                    if (dragSourceType === 'row' && dragSourceParentId === targetParentId && dragSourceColumnIndex === targetColumnIndex) {
                        const rect = this.getBoundingClientRect();
                        const midpoint = rect.top + rect.height / 2;

                        $('.wpcalx-row-child-component').removeClass('drag-over-top drag-over-bottom');

                        if (e.clientY < midpoint) {
                            $(this).addClass('drag-over-top');
                        } else {
                            $(this).addClass('drag-over-bottom');
                        }
                    }
                }
                // Handle dragging a canvas component
                else if (draggingComponent) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            });

            childEl.addEventListener('dragleave', function(e) {
                if (!this.contains(e.relatedTarget)) {
                    $(this).removeClass('drag-over-top drag-over-bottom');
                }
            });

            childEl.addEventListener('drop', function(e) {
                const draggedChildId = e.dataTransfer.getData('childId');
                const sourceParentId = e.dataTransfer.getData('sourceParentId');
                const sourceColumnIndex = e.dataTransfer.getData('sourceColumnIndex');
                const sourceType = e.dataTransfer.getData('sourceType');
                const componentId = e.dataTransfer.getData('componentId');

                const targetChildId = $childEl.data('child-id');
                const targetParentId = $childEl.data('parent-id');
                const targetColumnIndex = $childEl.data('column-index');

                // Handle reordering within the same row column
                if (draggedChildId && sourceType === 'row' && sourceParentId === targetParentId && String(sourceColumnIndex) === String(targetColumnIndex) && draggedChildId !== targetChildId) {
                    e.preventDefault();
                    e.stopPropagation();

                    const rect = this.getBoundingClientRect();
                    const midpoint = rect.top + rect.height / 2;
                    const insertBefore = e.clientY < midpoint;

                    reorderRowChild(draggedChildId, targetChildId, sourceParentId, parseInt(sourceColumnIndex), insertBefore);

                    $(this).removeClass('drag-over-top drag-over-bottom');
                }
                // Handle cross-container move (child from another row/section to this row)
                else if (draggedChildId && (sourceParentId !== targetParentId || String(sourceColumnIndex) !== String(targetColumnIndex))) {
                    e.preventDefault();
                    e.stopPropagation();

                    moveChildComponent(draggedChildId, sourceParentId, sourceColumnIndex, targetParentId, targetColumnIndex, 'row');
                }
                // Handle moving canvas component into this row
                else if (componentId && componentId !== targetParentId) {
                    e.preventDefault();
                    e.stopPropagation();

                    moveCanvasComponentToRow(componentId, targetParentId, targetColumnIndex);
                }
            });
        });

        // Add drag handlers for section child components
        $wrapper.find('.wpcalx-section-child-component').each(function() {
            const $childEl = $(this);
            const childEl = this;

            childEl.addEventListener('dragstart', function(e) {
                e.stopPropagation();
                const childId = $childEl.data('child-id');
                const parentId = $childEl.data('parent-id');

                console.log('Section child dragstart:', { childId, parentId });

                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('childId', childId);
                e.dataTransfer.setData('sourceParentId', parentId);
                e.dataTransfer.setData('sourceType', 'section');
                $(this).addClass('dragging-child');
            });

            childEl.addEventListener('dragend', function(e) {
                $(this).removeClass('dragging-child');
                $('.wpcalx-section-child-component').removeClass('drag-over-top drag-over-bottom');
            });

            childEl.addEventListener('dragover', function(e) {
                const draggingChild = document.querySelector('.dragging-child');
                const draggingComponent = document.querySelector('.wpcalx-canvas-component.dragging');

                // Handle dragging a child component
                if (draggingChild && draggingChild !== this) {
                    e.preventDefault();
                    e.stopPropagation();

                    const $draggingChild = $(draggingChild);
                    const dragSourceParentId = $draggingChild.data('parent-id');
                    const dragSourceType = $draggingChild.hasClass('wpcalx-section-child-component') ? 'section' : 'row';

                    const targetParentId = $childEl.data('parent-id');

                    // Show reordering UI if within the same section
                    if (dragSourceType === 'section' && dragSourceParentId === targetParentId) {
                        const rect = this.getBoundingClientRect();
                        const midpoint = rect.top + rect.height / 2;

                        $('.wpcalx-section-child-component').removeClass('drag-over-top drag-over-bottom');

                        if (e.clientY < midpoint) {
                            $(this).addClass('drag-over-top');
                        } else {
                            $(this).addClass('drag-over-bottom');
                        }
                    }
                }
                // Handle dragging a canvas component
                else if (draggingComponent) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            });

            childEl.addEventListener('dragleave', function(e) {
                if (!this.contains(e.relatedTarget)) {
                    $(this).removeClass('drag-over-top drag-over-bottom');
                }
            });

            childEl.addEventListener('drop', function(e) {
                const draggedChildId = e.dataTransfer.getData('childId');
                const sourceParentId = e.dataTransfer.getData('sourceParentId');
                const sourceColumnIndex = e.dataTransfer.getData('sourceColumnIndex');
                const sourceType = e.dataTransfer.getData('sourceType');
                const componentId = e.dataTransfer.getData('componentId');

                const targetChildId = $childEl.data('child-id');
                const targetParentId = $childEl.data('parent-id');

                // Handle reordering within the same section
                if (draggedChildId && sourceType === 'section' && sourceParentId === targetParentId && draggedChildId !== targetChildId) {
                    e.preventDefault();
                    e.stopPropagation();

                    const rect = this.getBoundingClientRect();
                    const midpoint = rect.top + rect.height / 2;
                    const insertBefore = e.clientY < midpoint;

                    reorderSectionChild(draggedChildId, targetChildId, sourceParentId, insertBefore);

                    $(this).removeClass('drag-over-top drag-over-bottom');
                }
                // Handle cross-container move (child from row or another section to this section)
                else if (draggedChildId && sourceParentId !== targetParentId) {
                    e.preventDefault();
                    e.stopPropagation();

                    moveChildComponent(draggedChildId, sourceParentId, sourceColumnIndex, targetParentId, null, 'section');
                }
                // Handle moving canvas component into this section
                else if (componentId && componentId !== targetParentId) {
                    e.preventDefault();
                    e.stopPropagation();

                    moveCanvasComponentToSection(componentId, targetParentId);
                }
            });
        });

        return $wrapper;
    }

    /**
     * Get component icon
     */
    function getComponentIcon(type) {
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

    /**
     * Get component preview HTML
     */
    function getComponentPreview(component) {
        switch(component.type) {
            case 'text':
            case 'number':
            case 'currency':
                return `<input type="${component.type === 'text' ? 'text' : 'number'}" class="preview-input" placeholder="${escapeHtml(component.label)}" disabled>`;

            case 'date':
                return `<input type="date" class="preview-input" disabled>`;

            case 'slider':
                return `<input type="range" min="${component.min}" max="${component.max}" value="${component.value}" class="preview-input" disabled>
                        <div class="preview-value">${component.value}</div>`;

            case 'select':
                const selectOptions = component.options.map(opt =>
                    `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`
                ).join('');
                return `<select class="preview-input" disabled>${selectOptions}</select>`;

            case 'radio':
                const radioOptions = component.options.map((opt, idx) =>
                    `<label class="preview-radio">
                        <input type="radio" name="preview_${component.id}" disabled ${idx === 0 ? 'checked' : ''}>
                        ${escapeHtml(opt.label)}
                    </label>`
                ).join('');
                return `<div class="preview-radio-group">${radioOptions}</div>`;

            case 'checkbox':
                return `<label class="preview-checkbox">
                            <input type="checkbox" disabled>
                            ${escapeHtml(component.label)}
                        </label>`;

            case 'result':
            case 'display':
                return `<div class="preview-result">
                            <strong>Formula:</strong> ${escapeHtml(component.formula || 'Not set')}
                        </div>`;

            case 'row':
                return getRowPreview(component);

            case 'section':
                return getSectionPreview(component);

            case 'heading':
                return `<${component.level} class="preview-heading">${escapeHtml(component.text)}</${component.level}>`;

            case 'paragraph':
                return `<p class="preview-paragraph">${escapeHtml(component.text)}</p>`;

            case 'divider':
                return `<hr class="preview-divider">`;

            case 'table':
                return getTablePreview(component);

            case 'chart':
                return getChartPreview(component);

            default:
                return `<div class="preview-generic">${escapeHtml(component.type)}</div>`;
        }
    }

    /**
     * Get row preview with columns
     */
    function getRowPreview(component) {
        const layoutPresets = getLayoutPresets();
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
                    <span class="dashicons ${getComponentIcon(child.type)}"></span>
                    <span class="child-label">${escapeHtml(child.label)}</span>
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
                <strong>Layout:</strong> ${escapeHtml(preset.label)}
            </div>
            <div class="preview-row-columns">${columnsHtml}</div>
        `;
    }

    /**
     * Get section preview with children
     */
    function getSectionPreview(component) {
        const children = component.children || [];
        const title = component.title || '';
        const bgColor = component.bgColor || '#f9f9f9';
        const showBorder = component.showBorder !== false;

        const childrenHtml = children.map(child => `
            <div class="wpcalx-section-child-component" data-child-id="${child.id}" data-parent-id="${component.id}" draggable="true">
                <span class="dashicons dashicons-menu wpcalx-drag-handle" title="Drag to move"></span>
                <span class="dashicons ${getComponentIcon(child.type)}"></span>
                <span class="child-label">${escapeHtml(child.label)}</span>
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
            ${title ? `<div class="preview-section-header"><strong>${escapeHtml(title)}</strong></div>` : ''}
            <div class="wpcalx-section-drop-zone" style="background: ${escapeHtml(bgColor)}; ${borderStyle} min-height: 60px; padding: 10px; border-radius: 4px;">
                ${emptyState}
                ${childrenHtml}
            </div>
        `;
    }

    /**
     * Get layout presets
     */
    function getLayoutPresets() {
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

    /**
     * Edit component
     */
    function editComponent(componentId) {
        const component = builderData.components.find(c => c.id === componentId);
        if (!component) return;

        // Open edit modal
        openEditModal(component);
    }

    /**
     * Open edit modal for component
     */
    function openEditModal(component) {
        const fieldsHtml = generateEditFields(component);

        const $modal = $('<div class="wpcalx-edit-modal">');
        const $modalContent = $(`
            <div class="wpcalx-edit-modal-content">
                <div class="wpcalx-edit-modal-header">
                    <h3>Edit ${escapeHtml(component.type.charAt(0).toUpperCase() + component.type.slice(1))}</h3>
                    <button type="button" class="wpcalx-edit-modal-close">&times;</button>
                </div>
                <div class="wpcalx-edit-modal-body">
                    ${fieldsHtml}
                </div>
                <div class="wpcalx-edit-modal-footer">
                    <button type="button" class="button wpcalx-edit-modal-close">Cancel</button>
                    <button type="button" class="button button-primary wpcalx-save-component" data-component-id="${component.id}">Save Changes</button>
                </div>
            </div>
        `);

        $modal.append($modalContent);
        $('body').append($modal);
        $modal.fadeIn(200);

        // Close handlers
        $modal.find('.wpcalx-edit-modal-close').on('click', function() {
            closeEditModal($modal);
        });

        // Click outside to close
        $modal.on('click', function(e) {
            if ($(e.target).hasClass('wpcalx-edit-modal')) {
                closeEditModal($modal);
            }
        });

        // Save handler
        $modal.find('.wpcalx-save-component').on('click', function() {
            saveComponentFromModal(component, $modal);
        });

        // Add option handlers for select/radio
        initOptionHandlers($modal);

        // Initialize chart data handlers
        if (component.type === 'chart') {
            initChartDataHandlers($modal);
        }

        // Initialize CodeMirror for formula editors
        initFormulaEditors($modal);

        // Initialize row layout handlers
        initRowLayoutHandlers($modal);

        // Initialize table editor handlers
        if (component.type === 'table') {
            initTableEditorHandlers($modal, component);
        }
    }

    /**
     * Get formula buttons HTML
     */
    function getFormulaButtons() {
        return `
            <div class="wpcalx-formula-buttons">
                <div class="wpcalx-formula-section">
                    <span class="wpcalx-formula-section-label">Operators:</span>
                    <button type="button" class="button wpcalx-formula-btn operator" data-insert="+">+</button>
                    <button type="button" class="button wpcalx-formula-btn operator" data-insert="-">−</button>
                    <button type="button" class="button wpcalx-formula-btn operator" data-insert="*">×</button>
                    <button type="button" class="button wpcalx-formula-btn operator" data-insert="/">/</button>
                    <button type="button" class="button wpcalx-formula-btn operator" data-insert="(">(</button>
                    <button type="button" class="button wpcalx-formula-btn operator" data-insert=")">)</button>
                </div>
                <div class="wpcalx-formula-section">
                    <span class="wpcalx-formula-section-label">Functions:</span>
                    <button type="button" class="button wpcalx-formula-btn function" data-insert="SUM()">SUM</button>
                    <button type="button" class="button wpcalx-formula-btn function" data-insert="AVG()">AVG</button>
                    <button type="button" class="button wpcalx-formula-btn function" data-insert="MIN()">MIN</button>
                    <button type="button" class="button wpcalx-formula-btn function" data-insert="MAX()">MAX</button>
                    <button type="button" class="button wpcalx-formula-btn function" data-insert="IF()">IF</button>
                    <button type="button" class="button wpcalx-formula-btn function" data-insert="ROUND()">ROUND</button>
                </div>
            </div>
        `;
    }

    /**
     * Generate edit fields based on component type
     */
    function generateEditFields(component) {
        let fields = [];

        // Common fields - always shown unless component type is divider
        if (component.type !== 'divider') {
            fields.push('<div class="wpcalx-fields-grid">');
            fields.push(`
                <div class="wpcalx-field">
                    <label>Label</label>
                    <input type="text" name="label" value="${escapeHtml(component.label)}" class="widefat">
                </div>
            `);

            fields.push(`
                <div class="wpcalx-field">
                    <label>Name/ID <small>(Used for formulas)</small></label>
                    <input type="text" name="name" value="${escapeHtml(component.name)}" class="widefat" pattern="[a-zA-Z_][a-zA-Z0-9_]*">
                </div>
            `);
        } else {
            fields.push('<div class="wpcalx-fields-grid">');
        }

        // Type-specific fields
        switch(component.type) {
            case 'text':
                fields.push(`
                    <div class="wpcalx-field">
                        <label>Placeholder</label>
                        <input type="text" name="placeholder" value="${escapeHtml(component.placeholder || '')}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Default Value</label>
                        <input type="text" name="value" value="${escapeHtml(component.value || '')}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Data Cell <small>(e.g., A1)</small></label>
                        <input type="text" name="dataCell" value="${escapeHtml(component.dataCell || '')}" class="widefat" placeholder="A1">
                    </div>
                    <div class="wpcalx-field">
                        <label>CSS Class <small>(Optional)</small></label>
                        <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                    </div>
                `);
                fields.push('</div>'); // Close grid
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full wpcalx-formula-editor">
                        <label>Data Formula <small>(Optional calculation formula)</small></label>
                        <textarea name="dataFormula" class="widefat wpcalx-formula-input" rows="2" placeholder="e.g., A1 * 1.15">${escapeHtml(component.dataFormula || '')}</textarea>
                        ${getFormulaButtons()}
                        <p class="description">Leave empty if this is a user input field</p>
                    </div>
                `);
                break;

            case 'number':
            case 'currency':
                fields.push(`
                    <div class="wpcalx-field">
                        <label>Minimum Value</label>
                        <input type="number" name="min" value="${component.min}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Maximum Value</label>
                        <input type="number" name="max" value="${component.max}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Step</label>
                        <input type="number" name="step" value="${component.step}" class="widefat" step="any">
                    </div>
                    <div class="wpcalx-field">
                        <label>Default Value</label>
                        <input type="number" name="value" value="${component.value}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Data Cell <small>(e.g., A1)</small></label>
                        <input type="text" name="dataCell" value="${escapeHtml(component.dataCell || '')}" class="widefat" placeholder="A1">
                    </div>
                `);
                if (component.type === 'currency') {
                    fields.push(`
                        <div class="wpcalx-field">
                            <label>Currency Symbol</label>
                            <input type="text" name="currencySymbol" value="${escapeHtml(component.currencySymbol || '$')}" class="widefat">
                        </div>
                    `);
                } else {
                    fields.push(`
                        <div class="wpcalx-field">
                            <label>CSS Class <small>(Optional)</small></label>
                            <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                        </div>
                    `);
                }
                fields.push('</div>'); // Close grid
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full wpcalx-formula-editor">
                        <label>Data Formula <small>(Optional calculation formula)</small></label>
                        <textarea name="dataFormula" class="widefat wpcalx-formula-input" rows="2" placeholder="e.g., A1 * 1.15">${escapeHtml(component.dataFormula || '')}</textarea>
                        ${getFormulaButtons()}
                        <p class="description">Leave empty if this is a user input field</p>
                    </div>
                `);
                if (component.type === 'currency') {
                    fields.push(`
                        <div class="wpcalx-field wpcalx-field-full">
                            <label>CSS Class <small>(Optional)</small></label>
                            <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                        </div>
                    `);
                }
                break;

            case 'slider':
                fields.push(`
                    <div class="wpcalx-field">
                        <label>Minimum Value</label>
                        <input type="number" name="min" value="${component.min}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Maximum Value</label>
                        <input type="number" name="max" value="${component.max}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Step</label>
                        <input type="number" name="step" value="${component.step}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Default Value</label>
                        <input type="number" name="value" value="${component.value}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Data Cell <small>(e.g., A1)</small></label>
                        <input type="text" name="dataCell" value="${escapeHtml(component.dataCell || '')}" class="widefat" placeholder="A1">
                    </div>
                    <div class="wpcalx-field">
                        <label>
                            <input type="checkbox" name="showValue" ${component.showValue ? 'checked' : ''}>
                            Show value label
                        </label>
                    </div>
                `);
                fields.push('</div>'); // Close grid
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full wpcalx-formula-editor">
                        <label>Data Formula <small>(Optional calculation formula)</small></label>
                        <textarea name="dataFormula" class="widefat wpcalx-formula-input" rows="2" placeholder="e.g., A1 * 1.15">${escapeHtml(component.dataFormula || '')}</textarea>
                        ${getFormulaButtons()}
                        <p class="description">Leave empty if this is a user input field</p>
                    </div>
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>CSS Class <small>(Optional)</small></label>
                        <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                    </div>
                `);
                break;

            case 'date':
                fields.push(`
                    <div class="wpcalx-field">
                        <label>Default Value</label>
                        <input type="date" name="value" value="${escapeHtml(component.value || '')}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Date Format <small>(e.g., YYYY-MM-DD)</small></label>
                        <input type="text" name="format" value="${escapeHtml(component.format || 'YYYY-MM-DD')}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Data Cell <small>(e.g., A1)</small></label>
                        <input type="text" name="dataCell" value="${escapeHtml(component.dataCell || '')}" class="widefat" placeholder="A1">
                    </div>
                    <div class="wpcalx-field">
                        <label>CSS Class <small>(Optional)</small></label>
                        <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                    </div>
                `);
                fields.push('</div>'); // Close grid
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full wpcalx-formula-editor">
                        <label>Data Formula <small>(Optional calculation formula)</small></label>
                        <textarea name="dataFormula" class="widefat wpcalx-formula-input" rows="2" placeholder="e.g., A1 * 1.15">${escapeHtml(component.dataFormula || '')}</textarea>
                        ${getFormulaButtons()}
                        <p class="description">Leave empty if this is a user input field</p>
                    </div>
                `);
                break;

            case 'select':
            case 'radio':
                const optionsHtml = (component.options || []).map((opt, idx) => `
                    <div class="wpcalx-option-item" data-index="${idx}">
                        <input type="text" name="option_label_${idx}" value="${escapeHtml(opt.label)}" placeholder="Label" class="option-label">
                        <input type="text" name="option_value_${idx}" value="${escapeHtml(opt.value)}" placeholder="Value" class="option-value">
                        <button type="button" class="button wpcalx-remove-option" data-index="${idx}">
                            <span class="dashicons dashicons-trash"></span>
                        </button>
                    </div>
                `).join('');

                fields.push('</div>'); // Close grid
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>Options</label>
                        <div class="wpcalx-options-list">
                            ${optionsHtml}
                        </div>
                        <button type="button" class="button wpcalx-add-option">
                            <span class="dashicons dashicons-plus-alt2"></span> Add Option
                        </button>
                    </div>
                `);
                fields.push('<div class="wpcalx-fields-grid">');
                fields.push(`
                    <div class="wpcalx-field">
                        <label>Default Value</label>
                        <input type="text" name="value" value="${escapeHtml(component.value || '')}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Data Cell <small>(e.g., A1)</small></label>
                        <input type="text" name="dataCell" value="${escapeHtml(component.dataCell || '')}" class="widefat" placeholder="A1">
                    </div>
                `);
                fields.push('</div>'); // Close grid
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full wpcalx-formula-editor">
                        <label>Data Formula <small>(Optional calculation formula)</small></label>
                        <textarea name="dataFormula" class="widefat wpcalx-formula-input" rows="2" placeholder="e.g., A1 * 1.15">${escapeHtml(component.dataFormula || '')}</textarea>
                        ${getFormulaButtons()}
                        <p class="description">Leave empty if this is a user input field</p>
                    </div>
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>CSS Class <small>(Optional)</small></label>
                        <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                    </div>
                `);
                break;

            case 'checkbox':
                fields.push(`
                    <div class="wpcalx-field">
                        <label>
                            <input type="checkbox" name="value" ${component.value ? 'checked' : ''}>
                            Checked by default
                        </label>
                    </div>
                    <div class="wpcalx-field">
                        <label>Data Cell <small>(e.g., A1)</small></label>
                        <input type="text" name="dataCell" value="${escapeHtml(component.dataCell || '')}" class="widefat" placeholder="A1">
                    </div>
                `);
                fields.push('</div>'); // Close grid
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full wpcalx-formula-editor">
                        <label>Data Formula <small>(Optional calculation formula)</small></label>
                        <textarea name="dataFormula" class="widefat wpcalx-formula-input" rows="2" placeholder="e.g., IF(A1>100, 1, 0)">${escapeHtml(component.dataFormula || '')}</textarea>
                        ${getFormulaButtons()}
                        <p class="description">Leave empty if this is a user input field</p>
                    </div>
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>CSS Class <small>(Optional)</small></label>
                        <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                    </div>
                `);
                break;

            case 'result':
            case 'display':
                fields.push('</div>'); // Close grid
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full wpcalx-formula-editor">
                        <label>Formula <small>(e.g., A1 + A2 * 0.1)</small></label>
                        <textarea name="formula" class="widefat wpcalx-formula-input" rows="3">${escapeHtml(component.formula || '')}</textarea>
                        <div class="wpcalx-formula-buttons">
                            <div class="wpcalx-formula-section">
                                <span class="wpcalx-formula-section-label">Operators:</span>
                                <button type="button" class="button wpcalx-formula-btn operator" data-insert="+">+</button>
                                <button type="button" class="button wpcalx-formula-btn operator" data-insert="-">−</button>
                                <button type="button" class="button wpcalx-formula-btn operator" data-insert="*">×</button>
                                <button type="button" class="button wpcalx-formula-btn operator" data-insert="/">/</button>
                                <button type="button" class="button wpcalx-formula-btn operator" data-insert="(">(</button>
                                <button type="button" class="button wpcalx-formula-btn operator" data-insert=")">)</button>
                            </div>
                            <div class="wpcalx-formula-section">
                                <span class="wpcalx-formula-section-label">Functions:</span>
                                <button type="button" class="button wpcalx-formula-btn function" data-insert="SUM()">SUM</button>
                                <button type="button" class="button wpcalx-formula-btn function" data-insert="AVG()">AVG</button>
                                <button type="button" class="button wpcalx-formula-btn function" data-insert="MIN()">MIN</button>
                                <button type="button" class="button wpcalx-formula-btn function" data-insert="MAX()">MAX</button>
                                <button type="button" class="button wpcalx-formula-btn function" data-insert="IF()">IF</button>
                                <button type="button" class="button wpcalx-formula-btn function" data-insert="ROUND()">ROUND</button>
                            </div>
                        </div>
                        <p class="description">Use field names or cell references like A1, B2, etc.</p>
                    </div>
                `);
                fields.push('<div class="wpcalx-fields-grid">');
                fields.push(`
                    <div class="wpcalx-field">
                        <label>Data Format <small>(e.g., 0,0.00 or $0,0.00)</small></label>
                        <input type="text" name="format" value="${escapeHtml(component.format || '')}" class="widefat" placeholder="0,0.00">
                        <p class="description">Leave empty for default formatting</p>
                    </div>
                    <div class="wpcalx-field">
                        <label>Data Cell <small>(Output cell reference)</small></label>
                        <input type="text" name="dataCell" value="${escapeHtml(component.dataCell || '')}" class="widefat" placeholder="Z1">
                    </div>
                `);
                fields.push('</div>'); // Close grid
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>CSS Class <small>(Optional)</small></label>
                        <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                    </div>
                `);
                break;

            case 'heading':
                fields.push(`
                    <div class="wpcalx-field">
                        <label>Heading Text</label>
                        <input type="text" name="text" value="${escapeHtml(component.text || '')}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Heading Level</label>
                        <select name="level" class="widefat">
                            <option value="h1" ${component.level === 'h1' ? 'selected' : ''}>H1</option>
                            <option value="h2" ${component.level === 'h2' ? 'selected' : ''}>H2</option>
                            <option value="h3" ${component.level === 'h3' ? 'selected' : ''}>H3</option>
                            <option value="h4" ${component.level === 'h4' ? 'selected' : ''}>H4</option>
                            <option value="h5" ${component.level === 'h5' ? 'selected' : ''}>H5</option>
                            <option value="h6" ${component.level === 'h6' ? 'selected' : ''}>H6</option>
                        </select>
                    </div>
                `);
                fields.push('</div>'); // Close grid
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>CSS Class <small>(Optional)</small></label>
                        <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                    </div>
                `);
                break;

            case 'paragraph':
                fields.push('</div>'); // Close grid
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>Paragraph Text</label>
                        <textarea name="text" class="widefat" rows="4">${escapeHtml(component.text || '')}</textarea>
                    </div>
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>CSS Class <small>(Optional)</small></label>
                        <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                    </div>
                `);
                break;

            case 'row':
                fields.push(`
                    <div class="wpcalx-field">
                        <label>Number of Columns</label>
                        <select name="columns" class="widefat">
                            <option value="1" ${component.columns === 1 ? 'selected' : ''}>1 Column</option>
                            <option value="2" ${component.columns === 2 ? 'selected' : ''}>2 Columns</option>
                            <option value="3" ${component.columns === 3 ? 'selected' : ''}>3 Columns</option>
                            <option value="4" ${component.columns === 4 ? 'selected' : ''}>4 Columns</option>
                        </select>
                    </div>
                    <div class="wpcalx-field">
                        <label>Layout Preset</label>
                        <select name="layout" class="widefat wpcalx-layout-select">
                            <option value="equal" ${component.layout === 'equal' ? 'selected' : ''}>Equal Width</option>
                            ${component.columns === 2 ? `
                                <option value="67-33" ${component.layout === '67-33' ? 'selected' : ''}>67% - 33%</option>
                                <option value="33-67" ${component.layout === '33-67' ? 'selected' : ''}>33% - 67%</option>
                                <option value="75-25" ${component.layout === '75-25' ? 'selected' : ''}>75% - 25%</option>
                                <option value="25-75" ${component.layout === '25-75' ? 'selected' : ''}>25% - 75%</option>
                            ` : ''}
                            ${component.columns === 3 ? `
                                <option value="50-25-25" ${component.layout === '50-25-25' ? 'selected' : ''}>50% - 25% - 25%</option>
                                <option value="25-50-25" ${component.layout === '25-50-25' ? 'selected' : ''}>25% - 50% - 25%</option>
                                <option value="25-25-50" ${component.layout === '25-25-50' ? 'selected' : ''}>25% - 25% - 50%</option>
                            ` : ''}
                            <option value="custom" ${component.layout === 'custom' ? 'selected' : ''}>Custom</option>
                        </select>
                    </div>
                `);
                fields.push('</div>'); // Close grid

                // Custom column widths
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full wpcalx-custom-widths" style="display: ${component.layout === 'custom' ? 'block' : 'none'}">
                        <label>Custom Column Widths <small>(in percentages, e.g., "50, 30, 20")</small></label>
                        <input type="text" name="customWidths" value="${escapeHtml(component.customWidths || '')}" class="widefat" placeholder="50, 30, 20">
                        <p class="description">Enter widths separated by commas. Total should be 100%.</p>
                    </div>
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>CSS Class <small>(Optional)</small></label>
                        <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                    </div>
                `);
                break;

            case 'section':
                fields.push('</div>'); // Close grid
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>Section Title <small>(Optional)</small></label>
                        <input type="text" name="title" value="${escapeHtml(component.title || '')}" class="widefat">
                    </div>
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>Background Color <small>(Optional)</small></label>
                        <input type="color" name="bgColor" value="${escapeHtml(component.bgColor || '#f9f9f9')}">
                    </div>
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>
                            <input type="checkbox" name="showBorder" ${component.showBorder ? 'checked' : ''}>
                            Show Border
                        </label>
                    </div>
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>CSS Class <small>(Optional)</small></label>
                        <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                    </div>
                `);
                break;

            case 'divider':
                fields.push('</div>'); // Close grid
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>CSS Class <small>(Optional)</small></label>
                        <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                    </div>
                `);
                break;

            case 'table':
                const headers = component.headers || [];
                const baseCell = component.baseCell || 'A1';
                const cellData = component.cellData || {};

                fields.push(`
                    <div class="wpcalx-field">
                        <label>Base Cell <small>(Starting position)</small></label>
                        <input type="text" name="baseCell" value="${escapeHtml(baseCell)}" class="widefat" placeholder="A1" pattern="[A-Z]+[0-9]+">
                    </div>
                    <div class="wpcalx-field">
                        <label>Number of Rows</label>
                        <input type="number" name="rows" value="${component.rows || 3}" min="1" max="20" class="widefat wpcalx-table-rows">
                    </div>
                    <div class="wpcalx-field">
                        <label>Number of Columns</label>
                        <input type="number" name="columns" value="${component.columns || 3}" min="1" max="10" class="widefat wpcalx-table-columns">
                    </div>
                    <div class="wpcalx-field">
                        <label>
                            <input type="checkbox" name="showHeaders" ${component.showHeaders ? 'checked' : ''} class="wpcalx-table-show-headers">
                            Show Headers
                        </label>
                    </div>
                `);
                fields.push('</div>'); // Close grid

                // Interactive table editor
                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>Table Content Editor</label>
                        <div class="wpcalx-interactive-table-editor">
                            <!-- Will be generated dynamically -->
                        </div>
                    </div>
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>CSS Class <small>(Optional)</small></label>
                        <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                    </div>
                `);
                break;

            case 'chart':
                fields.push(`
                    <div class="wpcalx-field">
                        <label>Chart Title</label>
                        <input type="text" name="chartTitle" value="${escapeHtml(component.chartTitle || 'Chart Title')}" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Chart Type</label>
                        <select name="chartType" class="widefat">
                            <option value="bar" ${component.chartType === 'bar' ? 'selected' : ''}>Bar Chart</option>
                            <option value="line" ${component.chartType === 'line' ? 'selected' : ''}>Line Chart</option>
                            <option value="pie" ${component.chartType === 'pie' ? 'selected' : ''}>Pie Chart</option>
                            <option value="doughnut" ${component.chartType === 'doughnut' ? 'selected' : ''}>Doughnut Chart</option>
                        </select>
                    </div>
                    <div class="wpcalx-field">
                        <label>Width (px)</label>
                        <input type="number" name="width" value="${component.width || 400}" min="200" max="1200" class="widefat">
                    </div>
                    <div class="wpcalx-field">
                        <label>Height (px)</label>
                        <input type="number" name="height" value="${component.height || 300}" min="150" max="800" class="widefat">
                    </div>
                `);
                fields.push('</div>'); // Close grid

                fields.push(`
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>Data Source</label>
                        <select name="dataSource" class="widefat wpcalx-chart-data-source">
                            <option value="manual" ${component.dataSource === 'manual' ? 'selected' : ''}>Manual Entry</option>
                            <option value="cell-range" ${component.dataSource === 'cell-range' ? 'selected' : ''}>Cell Range</option>
                        </select>
                    </div>
                    <div class="wpcalx-field wpcalx-field-full wpcalx-chart-manual-section" style="display: ${component.dataSource === 'manual' ? 'block' : 'none'};">
                        <label>Chart Data</label>
                        <div class="wpcalx-chart-data-list">
                `);

                const labels = component.labels || ['Label 1', 'Label 2', 'Label 3'];
                const dataValues = component.dataValues || [10, 20, 30];
                for (let i = 0; i < labels.length; i++) {
                    fields.push(`
                        <div class="wpcalx-chart-data-item">
                            <input type="text" class="chart-label" value="${escapeHtml(labels[i])}" placeholder="Label">
                            <input type="number" class="chart-value" value="${dataValues[i]}" placeholder="Value">
                            <button type="button" class="button wpcalx-remove-chart-data">
                                <span class="dashicons dashicons-no"></span>
                            </button>
                        </div>
                    `);
                }

                fields.push(`
                        </div>
                        <button type="button" class="button wpcalx-add-chart-data">
                            <span class="dashicons dashicons-plus-alt"></span> Add Data Point
                        </button>
                    </div>
                    <div class="wpcalx-field wpcalx-field-full wpcalx-chart-range-section" style="display: ${component.dataSource === 'cell-range' ? 'block' : 'none'};">
                        <label>Cell Range <small>(e.g., A1:A10 for values)</small></label>
                        <input type="text" name="cellRange" value="${escapeHtml(component.cellRange || '')}" class="widefat" placeholder="A1:A10">
                    </div>
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>
                            <input type="checkbox" name="showLegend" ${component.showLegend ? 'checked' : ''}>
                            Show Legend
                        </label>
                    </div>
                    <div class="wpcalx-field wpcalx-field-full">
                        <label>CSS Class <small>(Optional)</small></label>
                        <input type="text" name="cssClass" value="${escapeHtml(component.cssClass || '')}" class="widefat">
                    </div>
                `);
                break;
        }

        return fields.join('');
    }

    /**
     * Initialize option handlers for select/radio
     */
    function initOptionHandlers($modal) {
        // Add option
        $modal.find('.wpcalx-add-option').on('click', function() {
            const $list = $(this).siblings('.wpcalx-options-list');
            const index = $list.find('.wpcalx-option-item').length;
            const $newOption = $(`
                <div class="wpcalx-option-item" data-index="${index}">
                    <input type="text" name="option_label_${index}" value="" placeholder="Label" class="option-label">
                    <input type="text" name="option_value_${index}" value="" placeholder="Value" class="option-value">
                    <button type="button" class="button wpcalx-remove-option" data-index="${index}">
                        <span class="dashicons dashicons-trash"></span>
                    </button>
                </div>
            `);
            $list.append($newOption);

            // Add remove handler
            $newOption.find('.wpcalx-remove-option').on('click', function() {
                $(this).closest('.wpcalx-option-item').remove();
            });
        });

        // Remove option
        $modal.find('.wpcalx-remove-option').on('click', function() {
            $(this).closest('.wpcalx-option-item').remove();
        });

        // Formula button handlers
        $modal.find('.wpcalx-formula-btn').on('click', function() {
            const insertText = $(this).data('insert');
            const $editor = $(this).closest('.wpcalx-formula-editor');
            const $textarea = $editor.find('.wpcalx-formula-input');

            // Check if CodeMirror is initialized
            if ($editor.data('codemirror')) {
                const cm = $editor.data('codemirror');
                const doc = cm.getDoc();
                const cursor = doc.getCursor();
                doc.replaceRange(insertText, cursor);

                // Position cursor
                if (insertText.includes('()')) {
                    const newPos = { line: cursor.line, ch: cursor.ch + insertText.length - 1 };
                    doc.setCursor(newPos);
                } else {
                    const newPos = { line: cursor.line, ch: cursor.ch + insertText.length };
                    doc.setCursor(newPos);
                }
                cm.focus();
            } else {
                // Fallback for plain textarea
                const textarea = $textarea[0];
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                const text = $textarea.val();

                // Insert at cursor position
                const newText = text.substring(0, start) + insertText + text.substring(end);
                $textarea.val(newText);

                // Set cursor position
                const cursorPos = start + insertText.length - (insertText.includes('()') ? 1 : 0);
                textarea.setSelectionRange(cursorPos, cursorPos);
                textarea.focus();
            }
        });
    }

    /**
     * Initialize chart data handlers
     */
    function initChartDataHandlers($modal) {
        // Toggle between manual and cell-range data source
        $modal.find('.wpcalx-chart-data-source').on('change', function() {
            const dataSource = $(this).val();
            if (dataSource === 'manual') {
                $modal.find('.wpcalx-chart-manual-section').show();
                $modal.find('.wpcalx-chart-range-section').hide();
            } else {
                $modal.find('.wpcalx-chart-manual-section').hide();
                $modal.find('.wpcalx-chart-range-section').show();
            }
        });

        // Add chart data point
        $modal.find('.wpcalx-add-chart-data').on('click', function() {
            const $list = $(this).siblings('.wpcalx-chart-data-list');
            const index = $list.find('.wpcalx-chart-data-item').length;
            const $newItem = $(`
                <div class="wpcalx-chart-data-item">
                    <input type="text" class="chart-label" value="" placeholder="Label">
                    <input type="number" class="chart-value" value="0" placeholder="Value">
                    <button type="button" class="button wpcalx-remove-chart-data">
                        <span class="dashicons dashicons-no"></span>
                    </button>
                </div>
            `);
            $list.append($newItem);

            // Add remove handler
            $newItem.find('.wpcalx-remove-chart-data').on('click', function() {
                $(this).closest('.wpcalx-chart-data-item').remove();
            });
        });

        // Remove chart data point
        $modal.find('.wpcalx-remove-chart-data').on('click', function() {
            $(this).closest('.wpcalx-chart-data-item').remove();
        });
    }

    /**
     * Initialize CodeMirror for formula editors
     */
    function initFormulaEditors($modal) {
        if (typeof CodeMirror === 'undefined') {
            console.warn('CodeMirror not loaded');
            return;
        }

        // Initialize CodeMirror for all formula textareas (both main formula and data-formula)
        $modal.find('textarea.wpcalx-formula-input').each(function() {
            const textarea = this;
            const $textarea = $(textarea);
            const $editor = $textarea.closest('.wpcalx-formula-editor');

            // Initialize CodeMirror
            const cm = CodeMirror.fromTextArea(textarea, {
                mode: 'javascript',
                lineNumbers: true,
                lineWrapping: true,
                theme: 'default',
                indentUnit: 2,
                tabSize: 2,
                matchBrackets: true,
                autoCloseBrackets: true,
                viewportMargin: Infinity,
                extraKeys: {
                    'Ctrl-Space': 'autocomplete'
                }
            });

            // Store CodeMirror instance
            $editor.data('codemirror', cm);

            // Update textarea on change
            cm.on('change', function() {
                cm.save();
            });
        });
    }

    /**
     * Initialize row layout handlers
     */
    function initRowLayoutHandlers($modal) {
        const $columnsSelect = $modal.find('select[name="columns"]');
        const $layoutSelect = $modal.find('select[name="layout"]');
        const $customWidths = $modal.find('.wpcalx-custom-widths');

        // Update layout presets when columns change
        $columnsSelect.on('change', function() {
            const columns = parseInt($(this).val());
            updateLayoutPresets($layoutSelect, columns);
        });

        // Show/hide custom widths field
        $layoutSelect.on('change', function() {
            if ($(this).val() === 'custom') {
                $customWidths.show();
            } else {
                $customWidths.hide();
            }
        });
    }

    /**
     * Update layout presets based on column count
     */
    function updateLayoutPresets($select, columns) {
        const currentValue = $select.val();
        let options = '<option value="equal">Equal Width</option>';

        if (columns === 2) {
            options += `
                <option value="67-33">67% - 33%</option>
                <option value="33-67">33% - 67%</option>
                <option value="75-25">75% - 25%</option>
                <option value="25-75">25% - 75%</option>
            `;
        } else if (columns === 3) {
            options += `
                <option value="50-25-25">50% - 25% - 25%</option>
                <option value="25-50-25">25% - 50% - 25%</option>
                <option value="25-25-50">25% - 25% - 50%</option>
            `;
        }

        options += '<option value="custom">Custom</option>';
        $select.html(options);

        // Try to maintain the current value if it's still valid
        if ($select.find(`option[value="${currentValue}"]`).length > 0) {
            $select.val(currentValue);
        } else {
            $select.val('equal');
        }
    }

    /**
     * Initialize interactive table editor handlers
     */
    function initTableEditorHandlers($modal, component) {
        const $interactiveEditor = $modal.find('.wpcalx-interactive-table-editor');

        // Generate interactive table
        function regenerateInteractiveTable() {
            const rows = parseInt($modal.find('input[name="rows"]').val()) || 3;
            const cols = parseInt($modal.find('input[name="columns"]').val()) || 3;
            const showHeaders = $modal.find('input[name="showHeaders"]').is(':checked');
            const baseCell = $modal.find('input[name="baseCell"]').val() || 'A1';
            const cellData = component.cellData || {};
            const headers = component.headers || [];

            let tableHtml = '<table class="wpcalx-editable-table">';

            // Headers row
            if (showHeaders) {
                tableHtml += '<thead><tr>';
                for (let c = 0; c < cols; c++) {
                    const cellRef = getCellRef(baseCell, c, 0);
                    const headerText = headers[c] || `Column ${c + 1}`;
                    const headerStyle = (component.headerStyles || {})[c] || {};

                    // Build inline style for header
                    let inlineStyle = '';
                    if (headerStyle.bgColor) inlineStyle += `background-color: ${headerStyle.bgColor};`;
                    if (headerStyle.textColor) inlineStyle += `color: ${headerStyle.textColor};`;
                    if (headerStyle.align) inlineStyle += `text-align: ${headerStyle.align};`;
                    if (headerStyle.weight) inlineStyle += `font-weight: ${headerStyle.weight};`;
                    if (headerStyle.fontStyle) inlineStyle += `font-style: ${headerStyle.fontStyle};`;

                    const headerClass = headerStyle.cssClass ? ` ${headerStyle.cssClass}` : '';

                    tableHtml += `
                        <th class="wpcalx-editable-cell wpcalx-header-cell${headerClass}" data-cell-ref="${cellRef}" data-col="${c}" style="${inlineStyle}">
                            <div class="cell-ref-label">${cellRef}</div>
                            <div class="cell-content">${escapeHtml(headerText) || '<span class="cell-placeholder">Click to edit</span>'}</div>
                            <span class="dashicons dashicons-edit cell-edit-icon"></span>
                        </th>
                    `;
                }
                tableHtml += '</tr></thead>';
            }

            // Data rows
            tableHtml += '<tbody>';
            const startRow = showHeaders ? 1 : 0;
            for (let r = 0; r < rows; r++) {
                tableHtml += '<tr>';
                for (let c = 0; c < cols; c++) {
                    const cellRef = getCellRef(baseCell, c, startRow + r);
                    const cellValue = cellData[cellRef] || '';
                    const cellStyle = (component.cellStyles || {})[cellRef] || {};

                    // Build inline style
                    let inlineStyle = '';
                    if (cellStyle.bgColor) inlineStyle += `background-color: ${cellStyle.bgColor};`;
                    if (cellStyle.textColor) inlineStyle += `color: ${cellStyle.textColor};`;
                    if (cellStyle.align) inlineStyle += `text-align: ${cellStyle.align};`;
                    if (cellStyle.weight) inlineStyle += `font-weight: ${cellStyle.weight};`;
                    if (cellStyle.fontStyle) inlineStyle += `font-style: ${cellStyle.fontStyle};`;

                    const cellClass = cellStyle.cssClass ? ` ${cellStyle.cssClass}` : '';

                    tableHtml += `
                        <td class="wpcalx-editable-cell${cellClass}" data-cell-ref="${cellRef}" style="${inlineStyle}">
                            <div class="cell-ref-label">${cellRef}</div>
                            <div class="cell-content">${escapeHtml(cellValue) || '<span class="cell-placeholder">Click to edit</span>'}</div>
                            <span class="dashicons dashicons-edit cell-edit-icon"></span>
                        </td>
                    `;
                }
                tableHtml += '</tr>';
            }
            tableHtml += '</tbody></table>';

            $interactiveEditor.html(tableHtml);

            // Add click handlers to cells
            $interactiveEditor.find('.wpcalx-editable-cell').on('click', function() {
                const cellRef = $(this).data('cell-ref');
                const isHeader = $(this).hasClass('wpcalx-header-cell');
                const col = $(this).data('col');

                if (isHeader) {
                    openHeaderEditModal(cellRef, col);
                } else {
                    openCellEditModal(cellRef);
                }
            });
        }

        // Open cell edit modal
        function openCellEditModal(cellRef) {
            const cellData = component.cellData || {};
            const cellStyles = component.cellStyles || {};
            const currentValue = cellData[cellRef] || '';
            const currentStyle = cellStyles[cellRef] || {};

            const $cellModal = $(`
                <div class="wpcalx-cell-edit-modal">
                    <div class="wpcalx-cell-edit-content">
                        <div class="wpcalx-cell-edit-header">
                            <h4>Edit Cell ${cellRef}</h4>
                            <button type="button" class="wpcalx-cell-edit-close">&times;</button>
                        </div>
                        <div class="wpcalx-cell-edit-body">
                            <div class="wpcalx-cell-edit-section">
                                <label>Cell Value or Formula</label>
                                <textarea class="widefat wpcalx-cell-value-input" rows="3" placeholder="Enter value or formula (e.g., =A1+B1)">${escapeHtml(currentValue)}</textarea>
                                <p class="description">Leave empty to allow user input in the calculator.</p>
                            </div>

                            <div class="wpcalx-cell-edit-section">
                                <h4 class="wpcalx-section-title">Cell Styling</h4>
                                <div class="wpcalx-style-grid">
                                    <div class="wpcalx-style-field">
                                        <label>CSS Class</label>
                                        <input type="text" class="widefat wpcalx-cell-css-class" value="${escapeHtml(currentStyle.cssClass || '')}" placeholder="custom-class">
                                    </div>
                                    <div class="wpcalx-style-field">
                                        <label>Background Color</label>
                                        <input type="color" class="wpcalx-cell-bg-color" value="${currentStyle.bgColor || '#ffffff'}">
                                    </div>
                                    <div class="wpcalx-style-field">
                                        <label>Text Color</label>
                                        <input type="color" class="wpcalx-cell-text-color" value="${currentStyle.textColor || '#000000'}">
                                    </div>
                                    <div class="wpcalx-style-field">
                                        <label>Text Align</label>
                                        <select class="widefat wpcalx-cell-align">
                                            <option value="">Default</option>
                                            <option value="left" ${currentStyle.align === 'left' ? 'selected' : ''}>Left</option>
                                            <option value="center" ${currentStyle.align === 'center' ? 'selected' : ''}>Center</option>
                                            <option value="right" ${currentStyle.align === 'right' ? 'selected' : ''}>Right</option>
                                        </select>
                                    </div>
                                    <div class="wpcalx-style-field">
                                        <label>Font Weight</label>
                                        <select class="widefat wpcalx-cell-weight">
                                            <option value="">Normal</option>
                                            <option value="bold" ${currentStyle.weight === 'bold' ? 'selected' : ''}>Bold</option>
                                            <option value="600" ${currentStyle.weight === '600' ? 'selected' : ''}>Semi-Bold</option>
                                            <option value="300" ${currentStyle.weight === '300' ? 'selected' : ''}>Light</option>
                                        </select>
                                    </div>
                                    <div class="wpcalx-style-field">
                                        <label>Font Style</label>
                                        <select class="widefat wpcalx-cell-font-style">
                                            <option value="">Normal</option>
                                            <option value="italic" ${currentStyle.fontStyle === 'italic' ? 'selected' : ''}>Italic</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="wpcalx-cell-edit-footer">
                            <button type="button" class="button wpcalx-cell-edit-clear">Clear All</button>
                            <button type="button" class="button button-primary wpcalx-cell-edit-save">Save</button>
                        </div>
                    </div>
                </div>
            `);

            $('body').append($cellModal);
            $cellModal.fadeIn(200);

            // Focus on input
            $cellModal.find('.wpcalx-cell-value-input').focus();

            // Save handler
            $cellModal.find('.wpcalx-cell-edit-save').on('click', function() {
                const newValue = $cellModal.find('.wpcalx-cell-value-input').val();
                const cssClass = $cellModal.find('.wpcalx-cell-css-class').val().trim();
                const bgColor = $cellModal.find('.wpcalx-cell-bg-color').val();
                const textColor = $cellModal.find('.wpcalx-cell-text-color').val();
                const align = $cellModal.find('.wpcalx-cell-align').val();
                const weight = $cellModal.find('.wpcalx-cell-weight').val();
                const fontStyle = $cellModal.find('.wpcalx-cell-font-style').val();

                // Save cell value
                if (!component.cellData) component.cellData = {};
                component.cellData[cellRef] = newValue;

                // Save cell styles
                if (!component.cellStyles) component.cellStyles = {};
                component.cellStyles[cellRef] = {
                    cssClass: cssClass,
                    bgColor: bgColor !== '#ffffff' ? bgColor : '',
                    textColor: textColor !== '#000000' ? textColor : '',
                    align: align,
                    weight: weight,
                    fontStyle: fontStyle
                };

                // Regenerate the table to apply styles
                regenerateInteractiveTable();

                $cellModal.fadeOut(200, function() { $(this).remove(); });
            });

            // Clear handler
            $cellModal.find('.wpcalx-cell-edit-clear').on('click', function() {
                if (component.cellData) {
                    delete component.cellData[cellRef];
                }
                if (component.cellStyles) {
                    delete component.cellStyles[cellRef];
                }

                regenerateInteractiveTable();

                $cellModal.fadeOut(200, function() { $(this).remove(); });
            });

            // Close handlers
            $cellModal.find('.wpcalx-cell-edit-close, .wpcalx-cell-edit-modal').on('click', function(e) {
                if (e.target === this) {
                    $cellModal.fadeOut(200, function() { $(this).remove(); });
                }
            });
        }

        // Open header edit modal
        function openHeaderEditModal(cellRef, colIndex) {
            const headers = component.headers || [];
            const headerStyles = component.headerStyles || {};
            const currentHeader = headers[colIndex] || '';
            const currentStyle = headerStyles[colIndex] || {};

            const $headerModal = $(`
                <div class="wpcalx-cell-edit-modal">
                    <div class="wpcalx-cell-edit-content">
                        <div class="wpcalx-cell-edit-header">
                            <h4>Edit Header ${cellRef}</h4>
                            <button type="button" class="wpcalx-cell-edit-close">&times;</button>
                        </div>
                        <div class="wpcalx-cell-edit-body">
                            <div class="wpcalx-cell-edit-section">
                                <label>Header Text</label>
                                <input type="text" class="widefat wpcalx-header-value-input" value="${escapeHtml(currentHeader)}" placeholder="Column ${colIndex + 1}">
                            </div>

                            <div class="wpcalx-cell-edit-section">
                                <h4 class="wpcalx-section-title">Header Styling</h4>
                                <div class="wpcalx-style-grid">
                                    <div class="wpcalx-style-field">
                                        <label>CSS Class</label>
                                        <input type="text" class="widefat wpcalx-header-css-class" value="${escapeHtml(currentStyle.cssClass || '')}" placeholder="custom-class">
                                    </div>
                                    <div class="wpcalx-style-field">
                                        <label>Background Color</label>
                                        <input type="color" class="wpcalx-header-bg-color" value="${currentStyle.bgColor || '#f0f0f1'}">
                                    </div>
                                    <div class="wpcalx-style-field">
                                        <label>Text Color</label>
                                        <input type="color" class="wpcalx-header-text-color" value="${currentStyle.textColor || '#000000'}">
                                    </div>
                                    <div class="wpcalx-style-field">
                                        <label>Text Align</label>
                                        <select class="widefat wpcalx-header-align">
                                            <option value="">Default</option>
                                            <option value="left" ${currentStyle.align === 'left' ? 'selected' : ''}>Left</option>
                                            <option value="center" ${currentStyle.align === 'center' ? 'selected' : ''}>Center</option>
                                            <option value="right" ${currentStyle.align === 'right' ? 'selected' : ''}>Right</option>
                                        </select>
                                    </div>
                                    <div class="wpcalx-style-field">
                                        <label>Font Weight</label>
                                        <select class="widefat wpcalx-header-weight">
                                            <option value="">Normal</option>
                                            <option value="bold" ${currentStyle.weight === 'bold' ? 'selected' : ''}>Bold</option>
                                            <option value="600" ${currentStyle.weight === '600' ? 'selected' : ''}>Semi-Bold</option>
                                            <option value="300" ${currentStyle.weight === '300' ? 'selected' : ''}>Light</option>
                                        </select>
                                    </div>
                                    <div class="wpcalx-style-field">
                                        <label>Font Style</label>
                                        <select class="widefat wpcalx-header-font-style">
                                            <option value="">Normal</option>
                                            <option value="italic" ${currentStyle.fontStyle === 'italic' ? 'selected' : ''}>Italic</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="wpcalx-cell-edit-footer">
                            <button type="button" class="button wpcalx-header-edit-clear">Clear All</button>
                            <button type="button" class="button button-primary wpcalx-header-edit-save">Save</button>
                        </div>
                    </div>
                </div>
            `);

            $('body').append($headerModal);
            $headerModal.fadeIn(200);

            // Focus on input
            $headerModal.find('.wpcalx-header-value-input').focus().select();

            // Save handler
            $headerModal.find('.wpcalx-header-edit-save').on('click', function() {
                const newHeader = $headerModal.find('.wpcalx-header-value-input').val();
                const cssClass = $headerModal.find('.wpcalx-header-css-class').val().trim();
                const bgColor = $headerModal.find('.wpcalx-header-bg-color').val();
                const textColor = $headerModal.find('.wpcalx-header-text-color').val();
                const align = $headerModal.find('.wpcalx-header-align').val();
                const weight = $headerModal.find('.wpcalx-header-weight').val();
                const fontStyle = $headerModal.find('.wpcalx-header-font-style').val();

                // Save header text
                if (!component.headers) component.headers = [];
                component.headers[colIndex] = newHeader;

                // Save header styles
                if (!component.headerStyles) component.headerStyles = {};
                component.headerStyles[colIndex] = {
                    cssClass: cssClass,
                    bgColor: bgColor !== '#f0f0f1' ? bgColor : '',
                    textColor: textColor !== '#000000' ? textColor : '',
                    align: align,
                    weight: weight,
                    fontStyle: fontStyle
                };

                // Regenerate the table to apply styles
                regenerateInteractiveTable();

                $headerModal.fadeOut(200, function() { $(this).remove(); });
            });

            // Clear handler
            $headerModal.find('.wpcalx-header-edit-clear').on('click', function() {
                if (component.headers) {
                    component.headers[colIndex] = '';
                }
                if (component.headerStyles) {
                    delete component.headerStyles[colIndex];
                }

                regenerateInteractiveTable();

                $headerModal.fadeOut(200, function() { $(this).remove(); });
            });

            // Close handlers
            $headerModal.find('.wpcalx-cell-edit-close, .wpcalx-cell-edit-modal').on('click', function(e) {
                if (e.target === this) {
                    $headerModal.fadeOut(200, function() { $(this).remove(); });
                }
            });
        }

        // Initial generation
        regenerateInteractiveTable();

        // Update table when dimensions change
        $modal.find('.wpcalx-table-columns, .wpcalx-table-rows').on('change', regenerateInteractiveTable);
        $modal.find('input[name="baseCell"]').on('change', regenerateInteractiveTable);
        $modal.find('.wpcalx-table-show-headers').on('change', regenerateInteractiveTable);
    }

    /**
     * Save component from modal
     */
    function saveComponentFromModal(component, $modal) {
        // Save all CodeMirror instances to textareas before reading values
        $modal.find('.wpcalx-formula-editor').each(function() {
            const cm = $(this).data('codemirror');
            if (cm) {
                cm.save();
            }
        });

        // Get form data
        const $body = $modal.find('.wpcalx-edit-modal-body');

        // Common fields
        component.label = $body.find('input[name="label"]').val().trim();
        component.name = $body.find('input[name="name"]').val().trim();

        // Type-specific fields
        switch(component.type) {
            case 'text':
                component.placeholder = $body.find('input[name="placeholder"]').val();
                component.value = $body.find('input[name="value"]').val();
                component.dataCell = $body.find('input[name="dataCell"]').val().trim().toUpperCase();
                component.dataFormula = $body.find('textarea[name="dataFormula"]').val().trim();
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();
                break;

            case 'number':
            case 'currency':
                component.min = parseFloat($body.find('input[name="min"]').val()) || 0;
                component.max = parseFloat($body.find('input[name="max"]').val()) || 1000000;
                component.step = parseFloat($body.find('input[name="step"]').val()) || 1;
                component.value = parseFloat($body.find('input[name="value"]').val()) || 0;
                component.dataCell = $body.find('input[name="dataCell"]').val().trim().toUpperCase();
                component.dataFormula = $body.find('textarea[name="dataFormula"]').val().trim();
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();
                if (component.type === 'currency') {
                    component.currencySymbol = $body.find('input[name="currencySymbol"]').val() || '$';
                }
                break;

            case 'slider':
                component.min = parseFloat($body.find('input[name="min"]').val()) || 0;
                component.max = parseFloat($body.find('input[name="max"]').val()) || 100;
                component.step = parseFloat($body.find('input[name="step"]').val()) || 1;
                component.value = parseFloat($body.find('input[name="value"]').val()) || 0;
                component.dataCell = $body.find('input[name="dataCell"]').val().trim().toUpperCase();
                component.dataFormula = $body.find('textarea[name="dataFormula"]').val().trim();
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();
                component.showValue = $body.find('input[name="showValue"]').is(':checked');
                break;

            case 'date':
                component.value = $body.find('input[name="value"]').val();
                component.format = $body.find('input[name="format"]').val() || 'YYYY-MM-DD';
                component.dataCell = $body.find('input[name="dataCell"]').val().trim().toUpperCase();
                component.dataFormula = $body.find('textarea[name="dataFormula"]').val().trim();
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();
                break;

            case 'select':
            case 'radio':
                const options = [];
                $body.find('.wpcalx-option-item').each(function() {
                    const label = $(this).find('.option-label').val().trim();
                    const value = $(this).find('.option-value').val().trim();
                    if (label && value) {
                        options.push({ label, value });
                    }
                });
                component.options = options.length > 0 ? options : [{ label: 'Option 1', value: '1' }];
                component.value = $body.find('input[name="value"]').val();
                component.dataCell = $body.find('input[name="dataCell"]').val().trim().toUpperCase();
                component.dataFormula = $body.find('textarea[name="dataFormula"]').val().trim();
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();
                break;

            case 'checkbox':
                component.value = $body.find('input[name="value"]').is(':checked');
                component.dataCell = $body.find('input[name="dataCell"]').val().trim().toUpperCase();
                component.dataFormula = $body.find('textarea[name="dataFormula"]').val().trim();
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();
                break;

            case 'result':
            case 'display':
                component.formula = $body.find('textarea[name="formula"]').val().trim();
                component.format = $body.find('input[name="format"]').val().trim();
                component.dataCell = $body.find('input[name="dataCell"]').val().trim().toUpperCase();
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();
                break;

            case 'heading':
                component.text = $body.find('input[name="text"]').val();
                component.level = $body.find('select[name="level"]').val();
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();
                break;

            case 'paragraph':
                component.text = $body.find('textarea[name="text"]').val();
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();
                break;

            case 'row':
                const newColumns = parseInt($body.find('select[name="columns"]').val());
                const newLayout = $body.find('select[name="layout"]').val();
                const customWidths = $body.find('input[name="customWidths"]').val();

                // If columns changed, we need to adjust children
                if (newColumns !== component.columns) {
                    // Preserve existing children or create empty arrays
                    const oldChildren = component.children || [];
                    const newChildren = [];

                    for (let i = 0; i < newColumns; i++) {
                        newChildren.push(oldChildren[i] || []);
                    }

                    component.children = newChildren;
                }

                component.columns = newColumns;
                component.layout = newLayout;
                component.customWidths = customWidths;
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();
                break;

            case 'section':
                component.title = $body.find('input[name="title"]').val();
                component.bgColor = $body.find('input[name="bgColor"]').val();
                component.showBorder = $body.find('input[name="showBorder"]').is(':checked');
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();
                break;

            case 'divider':
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();
                break;

            case 'table':
                component.baseCell = $body.find('input[name="baseCell"]').val().trim().toUpperCase() || 'A1';
                component.rows = parseInt($body.find('input[name="rows"]').val()) || 3;
                component.columns = parseInt($body.find('input[name="columns"]').val()) || 3;
                component.showHeaders = $body.find('input[name="showHeaders"]').is(':checked');
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();

                // Save headers
                component.headers = [];
                for (let i = 0; i < component.columns; i++) {
                    const headerVal = $body.find(`input[name="header_${i}"]`).val();
                    component.headers.push(headerVal || `Column ${i + 1}`);
                }

                // Save cell data
                component.cellData = {};
                $body.find('.wpcalx-cell-input').each(function() {
                    const cellRef = $(this).data('cell-ref');
                    const cellValue = $(this).val().trim();
                    if (cellValue) {
                        component.cellData[cellRef] = cellValue;
                    }
                });
                break;

            case 'chart':
                component.chartTitle = $body.find('input[name="chartTitle"]').val().trim();
                component.chartType = $body.find('select[name="chartType"]').val();
                component.width = parseInt($body.find('input[name="width"]').val()) || 400;
                component.height = parseInt($body.find('input[name="height"]').val()) || 300;
                component.dataSource = $body.find('select[name="dataSource"]').val();
                component.showLegend = $body.find('input[name="showLegend"]').is(':checked');
                component.cssClass = $body.find('input[name="cssClass"]').val().trim();

                if (component.dataSource === 'manual') {
                    component.labels = [];
                    component.dataValues = [];
                    $body.find('.wpcalx-chart-data-item').each(function() {
                        const label = $(this).find('.chart-label').val().trim();
                        const value = parseFloat($(this).find('.chart-value').val()) || 0;
                        if (label) {
                            component.labels.push(label);
                            component.dataValues.push(value);
                        }
                    });
                } else {
                    component.cellRange = $body.find('input[name="cellRange"]').val().trim();
                }
                break;
        }

        // Close modal and re-render
        closeEditModal($modal);
        renderComponents();
    }

    /**
     * Close edit modal
     */
    function closeEditModal($modal) {
        $modal.fadeOut(200, function() {
            $(this).remove();
        });
    }

    /**
     * Change row layout
     */
    function changeRowLayout(component) {
        const layoutPresets = getLayoutPresets();
        let options = layoutPresets.map((preset, idx) =>
            `${idx + 1}. ${preset.label}`
        ).join('\n');

        const choice = prompt(`Choose layout:\n${options}\n\nEnter number (1-${layoutPresets.length}):`);
        if (choice !== null) {
            const index = parseInt(choice) - 1;
            if (index >= 0 && index < layoutPresets.length) {
                const oldColumns = component.children ? component.children.length : 0;
                const newPreset = layoutPresets[index];

                component.layout = newPreset.value;
                component.columns = newPreset.columns;

                // Restructure children array to match new column count
                const oldChildren = component.children || [];
                const newChildren = Array(newPreset.columns).fill(null).map(() => []);

                // Redistribute existing children
                let childIndex = 0;
                for (let i = 0; i < oldColumns && i < oldChildren.length; i++) {
                    if (Array.isArray(oldChildren[i])) {
                        oldChildren[i].forEach(child => {
                            if (childIndex < newChildren.length) {
                                newChildren[childIndex % newChildren.length].push(child);
                                childIndex++;
                            }
                        });
                    }
                }

                component.children = newChildren;
                renderComponents();
            }
        }
    }

    /**
     * Reorder component in the canvas
     */
    function reorderComponent(draggedId, targetId, insertBefore) {
        const draggedIndex = builderData.components.findIndex(c => c.id === draggedId);
        const targetIndex = builderData.components.findIndex(c => c.id === targetId);

        if (draggedIndex === -1 || targetIndex === -1) return;

        // Remove the dragged component
        const [draggedComponent] = builderData.components.splice(draggedIndex, 1);

        // Calculate new index
        let newIndex = targetIndex;
        if (draggedIndex < targetIndex && !insertBefore) {
            newIndex = targetIndex;
        } else if (draggedIndex < targetIndex && insertBefore) {
            newIndex = targetIndex - 1;
        } else if (draggedIndex > targetIndex && insertBefore) {
            newIndex = targetIndex;
        } else if (draggedIndex > targetIndex && !insertBefore) {
            newIndex = targetIndex + 1;
        }

        // Insert at new position
        builderData.components.splice(newIndex, 0, draggedComponent);

        // Re-render
        renderComponents();
    }

    /**
     * Reorder child component within a row column
     */
    function reorderRowChild(draggedChildId, targetChildId, parentId, columnIndex, insertBefore) {
        // Find the parent row (could be nested)
        const result = findComponentRecursive(parentId, builderData.components);
        const parentComponent = result ? result.component : builderData.components.find(c => c.id === parentId);
        if (!parentComponent || parentComponent.type !== 'row') return;

        const columnChildren = parentComponent.children[columnIndex];
        if (!Array.isArray(columnChildren)) return;

        const draggedIndex = columnChildren.findIndex(c => c.id === draggedChildId);
        const targetIndex = columnChildren.findIndex(c => c.id === targetChildId);

        if (draggedIndex === -1 || targetIndex === -1) return;

        // Remove the dragged child
        const [draggedChild] = columnChildren.splice(draggedIndex, 1);

        // Calculate new index
        let newIndex = targetIndex;
        if (draggedIndex < targetIndex && !insertBefore) {
            newIndex = targetIndex;
        } else if (draggedIndex < targetIndex && insertBefore) {
            newIndex = targetIndex - 1;
        } else if (draggedIndex > targetIndex && insertBefore) {
            newIndex = targetIndex;
        } else if (draggedIndex > targetIndex && !insertBefore) {
            newIndex = targetIndex + 1;
        }

        // Insert at new position
        columnChildren.splice(newIndex, 0, draggedChild);

        // Re-render
        renderComponents();
    }

    /**
     * Reorder child component within a section
     */
    function reorderSectionChild(draggedChildId, targetChildId, parentId, insertBefore) {
        // Find the parent section (could be nested)
        const result = findComponentRecursive(parentId, builderData.components);
        const parentComponent = result ? result.component : builderData.components.find(c => c.id === parentId);
        if (!parentComponent || parentComponent.type !== 'section') return;

        const children = parentComponent.children;
        if (!Array.isArray(children)) return;

        const draggedIndex = children.findIndex(c => c.id === draggedChildId);
        const targetIndex = children.findIndex(c => c.id === targetChildId);

        if (draggedIndex === -1 || targetIndex === -1) return;

        // Remove the dragged child
        const [draggedChild] = children.splice(draggedIndex, 1);

        // Calculate new index
        let newIndex = targetIndex;
        if (draggedIndex < targetIndex && !insertBefore) {
            newIndex = targetIndex;
        } else if (draggedIndex < targetIndex && insertBefore) {
            newIndex = targetIndex - 1;
        } else if (draggedIndex > targetIndex && insertBefore) {
            newIndex = targetIndex;
        } else if (draggedIndex > targetIndex && !insertBefore) {
            newIndex = targetIndex + 1;
        }

        // Insert at new position
        children.splice(newIndex, 0, draggedChild);

        // Re-render
        renderComponents();
    }

    /**
     * Delete component
     */
    function deleteComponent(componentId) {
        if (!confirm('Are you sure you want to delete this component?')) {
            return;
        }

        builderData.components = builderData.components.filter(c => c.id !== componentId);
        renderComponents();

        if (builderData.components.length === 0) {
            showEmptyState();
        }
    }

    /**
     * Show empty state
     */
    function showEmptyState() {
        $('#wpcalx-canvas-drop-zone').html(`
            <div class="wpcalx-canvas-empty">
                <span class="dashicons dashicons-plus-alt"></span>
                <p>Drop components here to start building</p>
            </div>
        `);
    }

    /**
     * Initialize toolbar actions
     */
    function initToolbarActions() {
        $('#wpcalx-toggle-drawer').on('click', function() {
            $('#wpcalx-drawer').toggleClass('mobile-open');
        });

        $('#wpcalx-close-drawer').on('click', function() {
            $('#wpcalx-drawer').removeClass('mobile-open');
        });

        $('#wpcalx-preview-calc').on('click', function() {
            openPreviewModal();
        });

        $('#wpcalx-view-json').on('click', function() {
            const json = JSON.stringify(builderData, null, 2);
            const $modal = $('<div class="wpcalx-json-modal">')
                .html(`
                    <div class="wpcalx-json-modal-content">
                        <div class="wpcalx-json-modal-header">
                            <h3>JSON Configuration</h3>
                            <button type="button" class="wpcalx-json-modal-close">&times;</button>
                        </div>
                        <div class="wpcalx-json-modal-body">
                            <textarea readonly>${escapeHtml(json)}</textarea>
                        </div>
                        <div class="wpcalx-json-modal-footer">
                            <button type="button" class="button" onclick="navigator.clipboard.writeText(${JSON.stringify(json)})">Copy to Clipboard</button>
                            <button type="button" class="button button-primary wpcalx-json-modal-close">Close</button>
                        </div>
                    </div>
                `);

            $('body').append($modal);
            $modal.fadeIn(200);

            $modal.find('.wpcalx-json-modal-close').on('click', function() {
                $modal.fadeOut(200, function() {
                    $(this).remove();
                });
            });
        });
    }

    /**
     * Open preview modal with form renderer
     */
    function openPreviewModal() {
        const $modal = $(`
            <div class="wpcalx-preview-modal">
                <div class="wpcalx-preview-modal-content">
                    <div class="wpcalx-preview-modal-header">
                        <h3>Calculator Preview</h3>
                        <button type="button" class="wpcalx-preview-modal-close">&times;</button>
                    </div>
                    <div class="wpcalx-preview-modal-body">
                        <div class="wpcalx-preview-wrapper"></div>
                    </div>
                    <div class="wpcalx-preview-modal-footer">
                        <button type="button" class="button button-primary wpcalx-preview-modal-close">Close Preview</button>
                    </div>
                </div>
            </div>
        `);

        // Generate preview HTML from components
        const previewHtml = renderPreviewForm(builderData.components || []);
        $modal.find('.wpcalx-preview-wrapper').html(previewHtml);

        // Append to body and show
        $('body').append($modal);
        $modal.fadeIn(200);

        // Initialize Calx after short delay
        setTimeout(function() {
            const $form = $modal.find('.wpcalx-preview-form');
            if (typeof $.fn.calx !== 'undefined') {
                try {
                    $form.calx();

                    // Handle slider value display
                    $form.find('.wpcalx-preview-slider[data-show-value="true"]').on('input', function() {
                        const $slider = $(this);
                        const $valueDisplay = $slider.closest('.wpcalx-preview-field').find('.wpcalx-preview-slider-value');
                        $valueDisplay.text($slider.val());
                    });

                    console.log('CalxJS initialized on preview');
                } catch (e) {
                    console.error('Error initializing CalxJS:', e);
                }
            }
        }, 100);

        // Close handlers
        $modal.find('.wpcalx-preview-modal-close').on('click', function() {
            $modal.fadeOut(200, function() {
                $(this).remove();
            });
        });

        // Close on outside click
        $modal.on('click', function(e) {
            if ($(e.target).hasClass('wpcalx-preview-modal')) {
                $modal.fadeOut(200, function() {
                    $(this).remove();
                });
            }
        });
    }

    /**
     * Render preview form HTML (similar to frontend renderer)
     */
    function renderPreviewForm(components) {
        if (!components || components.length === 0) {
            return '<div class="wpcalx-preview-empty">No components added yet. Add components from the drawer to preview.</div>';
        }

        let html = '<form class="wpcalx-preview-form">';
        components.forEach(function(component) {
            html += renderPreviewComponent(component);
        });
        html += '</form>';
        return html;
    }

    /**
     * Render individual component for preview
     */
    function renderPreviewComponent(component) {
        if (!component || !component.type) return '';

        const dataCell = component.dataCell || '';
        const dataFormula = component.dataFormula || component.formula || '';
        const label = component.label || '';
        const value = component.value || '';
        const cssClass = component.cssClass || '';

        switch (component.type) {
            case 'text':
                return `
                    <div class="wpcalx-preview-field ${cssClass}">
                        ${label ? `<label>${escapeHtml(label)}</label>` : ''}
                        <input type="text" class="wpcalx-preview-input"
                               data-cell="${escapeHtml(dataCell)}"
                               ${dataFormula ? `data-formula="${escapeHtml(dataFormula)}"` : ''}
                               value="${escapeHtml(value)}"
                               placeholder="${escapeHtml(component.placeholder || '')}" />
                    </div>`;

            case 'number':
                return `
                    <div class="wpcalx-preview-field ${cssClass}">
                        ${label ? `<label>${escapeHtml(label)}</label>` : ''}
                        <input type="number" class="wpcalx-preview-input"
                               data-cell="${escapeHtml(dataCell)}"
                               ${dataFormula ? `data-formula="${escapeHtml(dataFormula)}"` : ''}
                               value="${escapeHtml(value)}"
                               min="${component.min || ''}"
                               max="${component.max || ''}"
                               step="${component.step || ''}" />
                    </div>`;

            case 'currency':
                const symbol = component.currencySymbol || '$';
                return `
                    <div class="wpcalx-preview-field ${cssClass}">
                        ${label ? `<label>${escapeHtml(label)}</label>` : ''}
                        <div class="wpcalx-preview-currency-wrapper">
                            <span class="wpcalx-preview-currency-symbol">${escapeHtml(symbol)}</span>
                            <input type="number" class="wpcalx-preview-input wpcalx-preview-input-currency"
                                   data-cell="${escapeHtml(dataCell)}"
                                   ${dataFormula ? `data-formula="${escapeHtml(dataFormula)}"` : ''}
                                   value="${escapeHtml(value)}"
                                   min="${component.min || ''}"
                                   max="${component.max || ''}"
                                   step="${component.step || ''}" />
                        </div>
                    </div>`;

            case 'slider':
                const showValue = component.showValue;
                return `
                    <div class="wpcalx-preview-field ${cssClass}">
                        ${label ? `<label>${escapeHtml(label)}${showValue ? ` <span class="wpcalx-preview-slider-value">${value}</span>` : ''}</label>` : ''}
                        <input type="range" class="wpcalx-preview-slider"
                               data-cell="${escapeHtml(dataCell)}"
                               ${dataFormula ? `data-formula="${escapeHtml(dataFormula)}"` : ''}
                               ${showValue ? 'data-show-value="true"' : ''}
                               value="${escapeHtml(value)}"
                               min="${component.min || 0}"
                               max="${component.max || 100}"
                               step="${component.step || 1}" />
                    </div>`;

            case 'date':
                return `
                    <div class="wpcalx-preview-field ${cssClass}">
                        ${label ? `<label>${escapeHtml(label)}</label>` : ''}
                        <input type="date" class="wpcalx-preview-input"
                               data-cell="${escapeHtml(dataCell)}"
                               ${dataFormula ? `data-formula="${escapeHtml(dataFormula)}"` : ''}
                               value="${escapeHtml(value)}" />
                    </div>`;

            case 'select':
                const options = component.options || [];
                return `
                    <div class="wpcalx-preview-field ${cssClass}">
                        ${label ? `<label>${escapeHtml(label)}</label>` : ''}
                        <select class="wpcalx-preview-input"
                                data-cell="${escapeHtml(dataCell)}"
                                ${dataFormula ? `data-formula="${escapeHtml(dataFormula)}"` : ''}>
                            ${options.map(opt => {
                                const optVal = opt.value || opt;
                                const optLabel = opt.label || opt;
                                const selected = optVal == value ? 'selected' : '';
                                return `<option value="${escapeHtml(optVal)}" ${selected}>${escapeHtml(optLabel)}</option>`;
                            }).join('')}
                        </select>
                    </div>`;

            case 'radio':
                const radioOptions = component.options || [];
                return `
                    <div class="wpcalx-preview-field ${cssClass}">
                        ${label ? `<label>${escapeHtml(label)}</label>` : ''}
                        <div class="wpcalx-preview-radio-group">
                            ${radioOptions.map((opt, idx) => {
                                const optVal = opt.value || opt;
                                const optLabel = opt.label || opt;
                                const checked = optVal == value ? 'checked' : '';
                                return `
                                    <label class="wpcalx-preview-radio-label">
                                        <input type="radio" name="${escapeHtml(component.name || component.id)}"
                                               value="${escapeHtml(optVal)}"
                                               data-cell="${escapeHtml(dataCell)}"
                                               ${dataFormula ? `data-formula="${escapeHtml(dataFormula)}"` : ''}
                                               ${checked} />
                                        <span>${escapeHtml(optLabel)}</span>
                                    </label>`;
                            }).join('')}
                        </div>
                    </div>`;

            case 'checkbox':
                const checked = component.value ? 'checked' : '';
                return `
                    <div class="wpcalx-preview-field ${cssClass}">
                        <label class="wpcalx-preview-checkbox-label">
                            <input type="checkbox"
                                   data-cell="${escapeHtml(dataCell)}"
                                   ${dataFormula ? `data-formula="${escapeHtml(dataFormula)}"` : ''}
                                   ${checked} />
                            <span>${escapeHtml(label)}</span>
                        </label>
                    </div>`;

            case 'result':
            case 'display':
                const format = component.format || '';
                return `
                    <div class="wpcalx-preview-field wpcalx-preview-field-result ${cssClass}">
                        ${label ? `<label>${escapeHtml(label)}</label>` : ''}
                        <div class="wpcalx-preview-display"
                             data-cell="${escapeHtml(dataCell)}"
                             ${dataFormula ? `data-formula="${escapeHtml(dataFormula)}"` : ''}
                             ${format ? `data-format="${escapeHtml(format)}"` : ''}>0</div>
                    </div>`;

            case 'heading':
                const level = component.level || 'h2';
                return `<${level} class="wpcalx-preview-heading ${cssClass}">${escapeHtml(component.text || 'Heading')}</${level}>`;

            case 'paragraph':
                return `<p class="wpcalx-preview-paragraph ${cssClass}">${escapeHtml(component.text || '')}</p>`;

            case 'divider':
                return `<hr class="wpcalx-preview-divider ${cssClass}" />`;

            case 'row':
                const columns = component.columns || 2;
                const children = component.children || [];
                return `
                    <div class="wpcalx-preview-row wpcalx-preview-row-${columns} ${cssClass}">
                        ${children.map((col, idx) => `
                            <div class="wpcalx-preview-column">
                                ${(col || []).map(child => renderPreviewComponent(child)).join('')}
                            </div>
                        `).join('')}
                    </div>`;

            case 'section':
                const sectionChildren = component.children || [];
                const bgColor = component.bgColor || '';
                const showBorder = component.showBorder;
                const borderClass = showBorder ? 'wpcalx-preview-section-bordered' : '';
                return `
                    <div class="wpcalx-preview-section ${borderClass} ${cssClass}" ${bgColor ? `style="background-color: ${escapeHtml(bgColor)}"` : ''}>
                        ${component.title ? `<h3 class="wpcalx-preview-section-title">${escapeHtml(component.title)}</h3>` : ''}
                        <div class="wpcalx-preview-section-content">
                            ${sectionChildren.map(child => renderPreviewComponent(child)).join('')}
                        </div>
                    </div>`;

            case 'table':
                return renderPreviewTable(component);

            case 'chart':
                return renderPreviewChart(component);

            default:
                return '';
        }
    }

    /**
     * Render table for preview
     */
    function renderPreviewTable(component) {
        const baseCell = component.baseCell || 'A1';
        const rows = component.rows || 3;
        const columns = component.columns || 3;
        const showHeaders = component.showHeaders !== false;
        const headers = component.headers || [];
        const cellData = component.cellData || {};
        const cellStyles = component.cellStyles || {};
        const headerStyles = component.headerStyles || {};
        const cssClass = component.cssClass || '';

        let html = `<div class="wpcalx-preview-table-wrapper ${cssClass}">`;
        html += '<table class="wpcalx-preview-table">';

        // Render headers
        if (showHeaders) {
            html += '<thead><tr>';
            for (let c = 0; c < columns; c++) {
                const cellRef = getCellRef(baseCell, c, 0);
                const headerText = headers[c] || `Column ${c + 1}`;
                const headerStyle = headerStyles[c] || {};
                const inlineStyle = buildCellStyle(headerStyle);
                const headerClass = headerStyle.cssClass ? ` ${headerStyle.cssClass}` : '';

                html += `<th class="wpcalx-preview-table-header${headerClass}"${inlineStyle ? ` style="${inlineStyle}"` : ''}>`;
                html += escapeHtml(headerText);
                html += '</th>';
            }
            html += '</tr></thead>';
        }

        // Render data rows
        html += '<tbody>';
        const startRow = showHeaders ? 1 : 0;
        for (let r = 0; r < rows; r++) {
            html += '<tr>';
            for (let c = 0; c < columns; c++) {
                const cellRef = getCellRef(baseCell, c, startRow + r);
                const cellValue = cellData[cellRef] || '';
                const cellStyle = cellStyles[cellRef] || {};
                const inlineStyle = buildCellStyle(cellStyle);
                const cellClass = cellStyle.cssClass ? ` ${cellStyle.cssClass}` : '';

                html += `<td class="wpcalx-preview-table-cell${cellClass}"${inlineStyle ? ` style="${inlineStyle}"` : ''}>`;

                if (cellValue) {
                    if (cellValue.startsWith('=')) {
                        html += `<span data-cell="${escapeHtml(cellRef)}" data-formula="${escapeHtml(cellValue)}">0</span>`;
                    } else {
                        html += `<input type="text" class="wpcalx-preview-table-input" value="${escapeHtml(cellValue)}" data-cell="${escapeHtml(cellRef)}" />`;
                    }
                } else {
                    html += `<input type="text" class="wpcalx-preview-table-input" data-cell="${escapeHtml(cellRef)}" />`;
                }

                html += '</td>';
            }
            html += '</tr>';
        }
        html += '</tbody></table></div>';

        return html;
    }

    /**
     * Render chart for preview
     */
    function renderPreviewChart(component) {
        const title = component.chartTitle || '';
        const type = component.chartType || 'bar';
        const width = component.width || 400;
        const height = component.height || 300;
        const cssClass = component.cssClass || '';

        let html = `<div class="wpcalx-preview-chart-wrapper ${cssClass}">`;
        if (title) {
            html += `<h4 class="wpcalx-preview-chart-title">${escapeHtml(title)}</h4>`;
        }
        html += `<div class="wpcalx-preview-chart-placeholder" style="width: ${width}px; height: ${height}px;">`;
        html += `<p>📊 ${escapeHtml(type.toUpperCase())} Chart</p>`;
        html += `<p style="font-size: 12px; color: #666;">Chart will be rendered with live data</p>`;
        html += `</div></div>`;

        return html;
    }

    /**
     * Build inline style from cell style object
     */
    function buildCellStyle(style) {
        if (!style) return '';

        const css = [];
        if (style.bgColor) css.push(`background-color: ${style.bgColor}`);
        if (style.textColor) css.push(`color: ${style.textColor}`);
        if (style.align) css.push(`text-align: ${style.align}`);
        if (style.weight) css.push(`font-weight: ${style.weight}`);
        if (style.fontStyle) css.push(`font-style: ${style.fontStyle}`);

        return css.join('; ');
    }

    /**
     * Initialize Calx on preview elements
     */
    function initPreviewCalx() {
        var $previewContent = $('#wpcalx-preview-content');
        var $previewModal = $('#wpcalx-preview-modal');

        // Clear any previous error messages
        $previewContent.find('.wpcalx-preview-error').remove();

        if (typeof $ === 'undefined' || typeof $.fn.calx === 'undefined') {
            showPreviewError('CalxJS jQuery plugin is not loaded. Please refresh the page and try again.');
            return;
        }

        var container = document.getElementById('wpcalx-preview-content');
        if (!container) {
            showPreviewError('Preview container not found.');
            return;
        }

        try {
            // Validate components before initializing Calx
            var elements = container.querySelectorAll('[data-cell]');
            var errors = [];
            var processedCells = 0;
            var usedCellAddresses = {};
            var inputCount = 0;
            var resultCount = 0;

            elements.forEach(function(element) {
                try {
                    var cellAddress = element.getAttribute('data-cell');
                    var formula = element.getAttribute('data-formula');
                    var type = element.getAttribute('data-type');

                    if (!cellAddress) {
                        errors.push('Element missing data-cell attribute');
                        return;
                    }

                    // Check for duplicate cell addresses
                    if (usedCellAddresses[cellAddress]) {
                        errors.push('Duplicate cell address: ' + cellAddress + ' (each component needs a unique cell address)');
                        return;
                    }
                    usedCellAddresses[cellAddress] = true;

                    // Validate cell address format
                    if (!/^[A-Z]+[0-9]+$/.test(cellAddress)) {
                        errors.push('Invalid cell address format: ' + cellAddress + ' (should be like A1, B2, etc.)');
                        return;
                    }

                    if (formula) {
                        // Validate formula
                        if (!formula.startsWith('=')) {
                            formula = '=' + formula;
                            element.setAttribute('data-formula', formula);
                        }

                        // Basic formula validation
                        try {
                            // Check for empty formulas
                            if (formula === '=') {
                                errors.push('Empty formula in cell ' + cellAddress);
                                return;
                            }
                            // Check for extremely long formulas
                            if (formula.length > 10000) {
                                errors.push('Formula too long for cell ' + cellAddress);
                                return;
                            }
                            // Basic syntax check - ensure it has valid characters
                            if (!/^=[A-Z0-9+\-*/().,\s]+$/.test(formula.replace(/\s/g, ''))) {
                                // Allow more complex formulas but warn about potential issues
                                console.warn('Complex formula detected in cell ' + cellAddress + ': ' + formula);
                            }
                        } catch (formulaError) {
                            errors.push('Invalid formula syntax in cell ' + cellAddress + ': ' + formulaError.message);
                            return;
                        }
                        resultCount++;
                    } else if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA' || element.tagName === 'SELECT') {
                        inputCount++;
                    }

                    processedCells++;

                } catch (elementError) {
                    errors.push('Error processing element: ' + elementError.message);
                }
            });

            if (errors.length > 0) {
                showPreviewError('Some components could not be initialized:<br>' + errors.join('<br>'));
                return;
            }

            if (processedCells === 0) {
                showPreviewError('No interactive components found to initialize.');
                return;
            }

            // Initialize Calx on the container using jQuery plugin
            $previewContent.calx();

            // Check for minimum requirements and show warnings
            var warnings = [];
            if (inputCount === 0) {
                warnings.push('No input components found. Your calculator will not be interactive without at least one input field.');
            }
            if (resultCount === 0) {
                warnings.push('No result/output components found. Your calculator will not display any calculated results.');
            }

            if (warnings.length > 0) {
                showPreviewError('Calculator initialized but with warnings:<br>' + warnings.join('<br>'));
            } else {
                console.log('Preview Calx initialized successfully with ' + processedCells + ' cells (' + inputCount + ' inputs, ' + resultCount + ' results)');
            }

        } catch (error) {
            console.error('Error initializing preview Calx:', error);
            showPreviewError('Failed to initialize calculator preview: ' + error.message);
        }
    }

    /**
     * Display error message in preview modal
     */
    function showPreviewError(message) {
        var $previewContent = $('#wpcalx-preview-content');
        var $errorDiv = $('<div class="wpcalx-preview-error notice notice-error"></div>');
        $errorDiv.html('<p><strong>Preview Error:</strong></p><p>' + message + '</p>');
        $previewContent.prepend($errorDiv);
    }

    /**
     * Initialize save configuration
     */
    function initSaveConfig() {
        $('#wpcalx-save-config').on('click', function() {
            saveConfiguration();
        });
    }

    /**
     * Save configuration
     */
    function saveConfiguration() {
        const $button = $('#wpcalx-save-config');
        const originalText = $button.text();

        $.ajax({
            url: wpcalxAdmin.ajaxUrl,
            type: 'POST',
            data: {
                action: 'wpcalx_save_calculator',
                nonce: wpcalxAdmin.nonce,
                id: $('#wpcalx-calculator-id').val(),
                name: $('#wpcalx-calculator-name').val(),
                description: $('#wpcalx-calculator-description').val(),
                shortcode: $('#wpcalx-calculator-shortcode').val(),
                config: JSON.stringify(builderData)
            },
            beforeSend: function() {
                $button.prop('disabled', true).html('<span class="dashicons dashicons-update-alt" style="animation: rotation 1s infinite linear;"></span> Saving...');
            },
            success: function(response) {
                if (response.success) {
                    $button.html('<span class="dashicons dashicons-yes"></span> Saved!');
                    setTimeout(function() {
                        $button.html(originalText);
                    }, 2000);
                } else {
                    alert('Error: ' + (response.data || 'Failed to save configuration'));
                }
            },
            error: function() {
                alert('Error: Failed to save configuration');
            },
            complete: function() {
                $button.prop('disabled', false);
            }
        });
    }

    /**
     * Escape HTML
     */
    function escapeHtml(text) {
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

})(jQuery);
