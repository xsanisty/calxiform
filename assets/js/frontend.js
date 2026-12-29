/**
 * Starts the calculators on the page
 */

/**
 * Count an event of a calculator, 'used' or 'printed'. A preview has no ID and is not counted
 */
window.calxiformTrack = function(form, event) {
    'use strict';

    if (form.dataset.calculator) {
        var data = new FormData();
        data.append('action', 'calxiform_track');
        data.append('calculator', form.dataset.calculator);
        data.append('event', event);
        navigator.sendBeacon(calxiformFrontend.ajaxUrl, data);
    }
};

jQuery(function($) {
    'use strict';

    $('.calxiform-form').each(function() {
        var form = this;
        var settings = JSON.parse(form.dataset.settings || '{}');

        // Give radio buttons and checkboxes their first value before Calx reads it
        form.querySelectorAll('.calxiform-choices').forEach(function(group) {
            var hidden = group.querySelector('input[type="hidden"]');
            var empty = hidden.value;

            hidden.value = readChoices(group, empty);
            group.addEventListener('change', function() {
                hidden.value = readChoices(group, empty);
                $(hidden).trigger('input');
            });
        });

        form.querySelectorAll('.calxiform-slider-value').forEach(function(output) {
            var slider = output.previousElementSibling;
            slider.addEventListener('input', function() {
                output.textContent = slider.value;
            });
        });

        var keepEmpty = createEmptyFields(form);

        $(form).calx({
            formatters: createFormatters(form),
            functions: createFunctions(settings.functions || [])
        });

        var sheet = $(form).calx('getSheet');

        if (settings.circular) {
            sheet.configureCircularReference(createCircularSettings(sheet, settings.circular));
            $(form).calx('calculate');
        }
        keepEmpty();

        var drawCharts = createCharts(form);
        var formatCells = createConditions(form, sheet);
        formatCells();

        // After Calx has calculated
        $(form).on('input change', function() {
            keepEmpty();
            drawCharts();
            formatCells();
        });

        countUse(form);

        // Enter would load the page again
        form.addEventListener('submit', function(event) {
            event.preventDefault();
        });
    });

    /**
     * Count the calculator as used at the first change by the visitor
     */
    function countUse(form) {
        function count(event) {
            // Not when values are filled in by a script
            if (event.isTrusted) {
                form.removeEventListener('input', count);
                calxiformTrack(form, 'used');
            }
        }

        form.addEventListener('input', count);
    }

    /**
     * Calx fills empty number fields with 0 when it calculates. Remember which ones the visitor left empty
     * @returns {Function} Makes them empty again
     */
    function createEmptyFields(form) {
        var fields = Array.from(form.querySelectorAll('.calxiform-input'));
        var empty = new Set();

        function remember(field) {
            // Text that is not a number yet, such as "-", is not empty
            var isEmpty = field.value === '' && !field.validity.badInput;
            empty[isEmpty ? 'add' : 'delete'](field);
        }

        fields.forEach(remember);

        // Capture, to be earlier than Calx
        form.addEventListener('input', function(event) {
            if (fields.indexOf(event.target) !== -1) {
                remember(event.target);
            }
        }, true);

        return function() {
            empty.forEach(function(field) {
                if (field.value !== '') {
                    field.value = '';
                }
            });
        };
    }

    /**
     * Value of the checked options. Numbers are added up, other values are listed
     */
    function readChoices(group, empty) {
        var values = Array.from(group.querySelectorAll('input:checked'), function(input) {
            return input.value;
        });

        if (values.length < 2) {
            return values.length ? values[0] : empty;
        }

        var numbers = values.map(Number);
        return numbers.some(isNaN) ? values.join(', ') : numbers.reduce(function(sum, number) {
            return sum + number;
        }, 0);
    }

    /**
     * Create a formatter for each format in use, for example "currency:2:$"
     */
    function createFormatters(form) {
        var formatters = {};

        form.querySelectorAll('[data-format]').forEach(function(element) {
            var format = element.dataset.format;
            var parts = format.split(':');
            var decimals = Math.min(Math.max(parts[1], 0), 20);

            // The symbol itself can contain a colon
            var symbol = parts.slice(2).join(':');

            formatters[format] = {
                format: function(value) {
                    // Show texts and errors such as #DIV/0! as they are
                    if (value === null || value === '' || isNaN(value)) {
                        return value === null ? '' : String(value);
                    }

                    var number = parts[0] === 'percentage' ? value * 100 : Number(value);
                    var text = Math.abs(number).toLocaleString('en-US', {
                        minimumFractionDigits: decimals,
                        maximumFractionDigits: decimals
                    });

                    // No minus for a number that is rounded to zero
                    var minus = number < 0 && /[1-9]/.test(text) ? '-' : '';
                    return minus + symbol + text + (parts[0] === 'percentage' ? '%' : '');
                }
            };
        });

        return formatters;
    }

    /**
     * Functions written in the formula settings
     */
    function createFunctions(list) {
        var functions = {};

        list.forEach(function(item) {
            var params = item.params.split(',').filter(function(param) {
                return param.trim();
            });
            var body = /\breturn\b/.test(item.body) ? item.body : 'return (' + item.body + ');';

            try {
                functions[item.name] = new Function(params.join(','), body);
            } catch (error) {
                // Formulas that use it show #NAME?
                console.error('CalxiForm: function ' + item.name, error);
            }
        });

        return functions;
    }

    function createCircularSettings(sheet, circular) {
        var options = {
            enabled: true,
            maxIterations: circular.maxIterations,
            maxChange: circular.maxChange
        };

        if (circular.stopWhen) {
            options.stopWhen = function() {
                return sheet.eval(circular.stopWhen) === true;
            };
        }

        return options;
    }

    /**
     * Conditional formatting
     * @returns {Function} Applies it to the current values
     */
    function createConditions(form, sheet) {
        var cells = Array.from(form.querySelectorAll('[data-conditions]'), function(element) {
            return { element: element, targets: findTargets(element), rules: JSON.parse(element.dataset.conditions) };
        });

        return function() {
            cells.forEach(function(cell) {
                var value = sheet.getCell(cell.element.dataset.cell).value;

                // The first rule that is met. A field that is not filled in has none
                var rule = cell.element.value !== '' && cell.rules.find(function(rule) {
                    return isMet(value, rule.operator, rule.isFormula ? sheet.eval(rule.value) : rule.value);
                });

                cell.rules.forEach(function(other) {
                    cell.targets.forEach(function(target) {
                        target.classList.toggle('calxiform-format-' + other.preset, !!rule && rule.preset === other.preset);
                    });
                });
            });
        };
    }

    /**
     * Elements that show the formatting of a cell
     */
    function findTargets(element) {
        if (element.type === 'hidden') {
            return [element.closest('.calxiform-choices')];
        }

        var output = element.type === 'range' && element.nextElementSibling;
        return output && output.matches('.calxiform-slider-value') ? [element, output] : [element];
    }

    function isMet(value, operator, expected) {
        var a = toNumber(value);
        var b = toNumber(expected);
        var numbers = !isNaN(a) && !isNaN(b);
        var text = String(value === null || value === undefined ? '' : value).toLowerCase();
        var expectedText = String(expected).toLowerCase();
        var equal = numbers ? a === b : text === expectedText;

        switch (operator) {
            case '<': return numbers && a < b;
            case '<=': return numbers && a <= b;
            case '>': return numbers && a > b;
            case '>=': return numbers && a >= b;
            case '=': return equal;
            case '!=': return !equal;
            case 'contains': return expectedText !== '' && text.indexOf(expectedText) !== -1;
        }

        return false;
    }

    /**
     * Number of a value such as 12, "12", "12%" or "2027-01-31", otherwise NaN
     */
    function toNumber(value) {
        var text = String(value === null || value === undefined ? '' : value).trim();
        if (text === '') return NaN;

        // Calx counts dates in days since 1900, 25569 is 1970-01-01
        if (/^\d{4}-\d\d-\d\d$/.test(text)) return Date.parse(text) / 86400000 + 25569;

        return text.slice(-1) === '%' ? Number(text.slice(0, -1)) / 100 : Number(text);
    }

    /**
     * Draw the charts
     * @returns {Function} Draws them again with the current values
     */
    function createCharts(form) {
        var charts = Array.from(form.querySelectorAll('.calxiform-chart'), function(element) {
            var settings = JSON.parse(element.dataset.chart);
            var round = settings.type === 'pie' || settings.type === 'doughnut';

            var readValues = function() {
                return Array.from(element.querySelectorAll('[data-cell]'), function(cell) {
                    return Number(cell.textContent) || 0;
                });
            };

            var chart = new Chart(element.querySelector('canvas'), {
                type: settings.type,
                data: {
                    labels: settings.labels,
                    datasets: [{
                        data: readValues(),
                        backgroundColor: settings.colors,
                        borderColor: settings.borders,
                        borderWidth: 2
                    }]
                },
                options: {
                    maintainAspectRatio: false,
                    plugins: { legend: { display: round } }
                }
            });

            return function() {
                chart.data.datasets[0].data = readValues();
                chart.update();
            };
        });

        return function() {
            charts.forEach(function(draw) {
                draw();
            });
        };
    }
});
