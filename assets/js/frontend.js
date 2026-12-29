/**
 * Starts the calculators on the page
 */
jQuery(function($) {
    'use strict';

    $('.wpcalx-form').each(function() {
        var form = this;

        // Give radio buttons and checkboxes their first value before Calx reads it
        form.querySelectorAll('.wpcalx-choices').forEach(function(group) {
            var hidden = group.querySelector('input[type="hidden"]');
            var empty = hidden.value;

            hidden.value = readChoices(group, empty);
            group.addEventListener('change', function() {
                hidden.value = readChoices(group, empty);
                $(hidden).trigger('input');
            });
        });

        form.querySelectorAll('.wpcalx-slider-value').forEach(function(output) {
            var slider = output.previousElementSibling;
            slider.addEventListener('input', function() {
                output.textContent = slider.value;
            });
        });

        // Calx fills empty number fields with 0, keep them empty so the placeholder shows
        var emptyFields = $(form).find('.wpcalx-input').filter(function() {
            return this.value === '';
        });

        $(form).calx({ formatters: createFormatters(form) });
        emptyFields.val('');

        var drawCharts = createCharts(form);
        $(form).on('input change', drawCharts);

        // Enter would load the page again
        form.addEventListener('submit', function(event) {
            event.preventDefault();
        });
    });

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
     * Draw the charts
     * @returns {Function} Draws them again with the current values
     */
    function createCharts(form) {
        var charts = Array.from(form.querySelectorAll('.wpcalx-chart'), function(element) {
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
