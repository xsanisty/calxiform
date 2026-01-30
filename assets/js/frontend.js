/**
 * Frontend JavaScript for WPCalx
 */

(function() {
    'use strict';

    window.initWPCalx = function(calculatorId, config) {
        if (typeof Calx === 'undefined') {
            console.error('CalxJS library not loaded');
            return;
        }

        var container = document.querySelector('[data-calculator-id="' + calculatorId + '"]');
        if (!container) {
            console.error('Calculator container not found');
            return;
        }

        // Create workbook
        var workbook = Calx.createWorkbook();
        var sheet = workbook.createSheet('main');

        // Process all elements with data-cell attribute
        var elements = container.querySelectorAll('[data-cell]');
        elements.forEach(function(element) {
            var cellAddress = element.getAttribute('data-cell');
            var formula = element.getAttribute('data-formula');
            var type = element.getAttribute('data-type');
            var format = element.getAttribute('data-format');

            if (!cellAddress) return;

            var cellConfig = {};

            if (formula) {
                cellConfig.formula = formula.startsWith('=') ? formula : '=' + formula;
            } else if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                cellConfig.value = element.value;
            }

            var cell = sheet.createCell(cellAddress, cellConfig);

            if (type) {
                var dataType = type.toLowerCase();
                if (Calx.DataType[dataType.toUpperCase()]) {
                    cell.type = Calx.DataType[dataType.toUpperCase()];
                }
            }

            if (format) {
                cell.format = format;
            }

            element._calxCell = cell;
        });

        // Build and calculate
        workbook.build();
        workbook.calculate();

        // Update displays
        updateDisplays(container);

        // Set up event listener
        container.addEventListener('input', function(e) {
            var element = e.target;
            if (!element._calxCell) return;

            element._calxCell.value = element.value;
            workbook.calculate();
            updateDisplays(container);
        });
    };

    function updateDisplays(container) {
        var elements = container.querySelectorAll('[data-cell]');
        elements.forEach(function(element) {
            var cell = element._calxCell;
            if (!cell) return;

            if (element.tagName !== 'INPUT' && element.tagName !== 'TEXTAREA') {
                var format = element.getAttribute('data-format');
                var displayValue = cell.value;

                if (format === 'date' && typeof displayValue === 'number') {
                    var date = new Date((displayValue - 25569) * 86400 * 1000);
                    displayValue = date.toLocaleDateString();
                } else if (format === 'currency') {
                    displayValue = '$' + parseFloat(displayValue || 0).toFixed(2);
                } else if (format === 'percentage') {
                    displayValue = (parseFloat(displayValue || 0) * 100).toFixed(2) + '%';
                }

                element.textContent = displayValue;
            }
        });
    }

})();
