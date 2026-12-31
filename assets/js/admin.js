/**
 * Admin JavaScript for CalxiForm
 */

(function($) {
    'use strict';

    let dataTable;
    const selected = new Set(); // IDs of the calculators for a bulk action
    let isEditMode = false;

    $(document).ready(function() {
        initDataTable();
        initModalHandlers();
        initFormHandlers();
        initImport();
        initBulkActions();
        initUsageChart();
    });

    /**
     * Chart on the usage page
     */
    function initUsageChart() {
        const canvas = document.getElementById('calxiform-usage-chart');
        if (!canvas) return;

        const days = JSON.parse(canvas.dataset.days);
        const colors = { used: '#2271b1', saved: '#1e7e34', printed: '#e67e22' };

        new Chart(canvas, {
            type: 'line',
            data: {
                labels: Object.keys(days),
                datasets: Object.keys(colors).map(event => ({
                    label: event.charAt(0).toUpperCase() + event.slice(1),
                    data: Object.values(days).map(day => day[event]),
                    borderColor: colors[event],
                    backgroundColor: colors[event],
                    borderWidth: 2,
                    pointRadius: 2
                }))
            },
            options: {
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
            }
        });
    }

    /**
     * Import calculators from a file
     */
    function initImport() {
        const $button = $('#calxiform-import');
        const $file = $('#calxiform-import-file');

        $button.on('click', () => $file.trigger('click'));

        $file.on('change', async function() {
            const file = this.files[0];
            if (!file) return;

            $button.prop('disabled', true).text('Importing...');
            try {
                const response = await $.post(calxiformAdmin.ajaxUrl, {
                    action: 'calxiform_import',
                    nonce: calxiformAdmin.nonce,
                    data: await file.text()
                });
                showMessage(response.success ? response.data.message : response.data, response.success ? 'success' : 'error');
                dataTable.ajax.reload();
            } catch (error) {
                showMessage('Failed to import the file', 'error');
            } finally {
                $button.prop('disabled', false).text('Import');
                this.value = ''; // The same file can be chosen again
            }
        });
    }

    /**
     * Export or delete the selected calculators. They stay selected on other pages of the list
     */
    function initBulkActions() {
        const $table = $('#calxiform-calculators-table');
        if (!$table.length) return;

        const getBoxes = () => $table.find('.calxiform-select').toArray();

        const update = () => {
            const boxes = getBoxes();
            const checked = boxes.filter(box => box.checked).length;
            $('#calxiform-select-all').prop({
                checked: checked > 0 && checked === boxes.length,
                indeterminate: checked > 0 && checked < boxes.length
            });
            $('#calxiform-bulk-count').text(selected.size ? selected.size + ' selected' : '');
        };

        const select = (box, isSelected) => {
            box.checked = isSelected;
            selected[isSelected ? 'add' : 'delete'](box.value);
        };

        $table.on('change', '.calxiform-select', function() {
            select(this, this.checked);
            update();
        });

        $('#calxiform-select-all').on('change', function() {
            getBoxes().forEach(box => select(box, this.checked));
            update();
        });

        // Another page, a search, or a new list after an import or delete
        $table.on('draw.dt', () => {
            const ids = dataTable.rows().data().toArray().map(row => String(row.id));
            selected.forEach(id => ids.includes(id) || selected.delete(id));
            getBoxes().forEach(box => { box.checked = selected.has(box.value); });
            update();
        });

        $('#calxiform-bulk-apply').on('click', () => {
            const action = $('#calxiform-bulk-action').val();
            if (!action) {
                showMessage('Choose a bulk action first', 'error');
            } else if (!selected.size) {
                showMessage('Select at least one calculator', 'error');
            } else if (action === 'export') {
                window.location.href = calxiformAdmin.exportUrl + '&id=' + [...selected].join(',');
            } else {
                deleteCalculators([...selected]);
            }
        });
    }

    /**
     * Initialize DataTable
     */
    function initDataTable() {
        if (!$('#calxiform-calculators-table').length) {
            return;
        }

        dataTable = $('#calxiform-calculators-table').DataTable({
            ajax: {
                url: calxiformAdmin.ajaxUrl,
                type: 'POST',
                data: {
                    action: 'calxiform_get_calculators',
                    nonce: calxiformAdmin.nonce
                },
                dataSrc: function(json) {
                    if (json.success) {
                        return json.data;
                    }
                    return [];
                }
            },
            columns: [
                {
                    data: null,
                    width: '20px',
                    orderable: false,
                    searchable: false,
                    className: 'calxiform-select-column',
                    render: function(data, type, row) {
                        return '<input type="checkbox" class="calxiform-select" value="' + row.id + '" aria-label="Select ' + escapeHtml(row.name) + '">';
                    }
                },
                {
                    data: 'name',
                    width: '20%',
                    render: function(data, type, row) {
                        return '<strong>' + escapeHtml(data) + '</strong>';
                    }
                },
                {
                    data: 'shortcode',
                    width: '25%',
                    render: function(data, type, row) {
                        return '<code>[calxiform id="' + escapeHtml(data) + '"]</code> ' +
                               '<button type="button" class="button button-small copy-shortcode" data-shortcode="' + escapeHtml(data) + '">Copy</button>';
                    }
                },
                {
                    data: 'description',
                    width: '22%',
                    render: function(data, type, row) {
                        if (!data) return '';
                        return escapeHtml(data.substring(0, 100)) + (data.length > 100 ? '...' : '');
                    }
                },
                {
                    data: 'usage',
                    width: '11%',
                    render: function(data, type) {
                        return type === 'display'
                            ? data.used + ' used<br>' + data.saved + ' saved<br>' + data.printed + ' printed'
                            : data.used;
                    }
                },
                {
                    data: 'created_at',
                    width: '12%',
                    render: function(data, type, row) {
                        return formatDate(data);
                    }
                },
                {
                    data: null,
                    width: '270px',
                    orderable: false,
                    render: function(data, type, row) {
                        return '<div class="action-buttons">' +
                               '<button type="button" class="button button-small button-primary build-calculator" data-id="' + row.id + '">Build</button> ' +
                               '<button type="button" class="button button-small edit-calculator" data-id="' + row.id + '">Edit</button> ' +
                               '<a class="button button-small" href="' + escapeHtml(calxiformAdmin.savedPageUrl) + '&amp;id=' + row.id + '">Saved Data (' + row.saves + ')</a> ' +
                               '<a class="button button-small" href="' + escapeHtml(calxiformAdmin.exportUrl) + '&amp;id=' + row.id + '">Export</a> ' +
                               '<button type="button" class="button button-small button-link-delete delete-calculator" data-id="' + row.id + '">Delete</button>' +
                               '</div>';
                    }
                }
            ],
            order: [[5, 'desc']],
            pageLength: 10,
            language: {
                emptyTable: 'No calculators found. Click "Add New" to create your first calculator.'
            }
        });

        // Handle action buttons
        $('#calxiform-calculators-table').on('click', '.build-calculator', function() {
            const id = $(this).data('id');
            window.location.href = calxiformAdmin.buildPageUrl + '&id=' + id;
        });

        $('#calxiform-calculators-table').on('click', '.edit-calculator', function() {
            const id = $(this).data('id');
            editCalculator(id);
        });

        $('#calxiform-calculators-table').on('click', '.delete-calculator', function() {
            deleteCalculators([String($(this).data('id'))]);
        });

        $('#calxiform-calculators-table').on('click', '.copy-shortcode', function() {
            const shortcode = '[calxiform id="' + $(this).data('shortcode') + '"]';
            copyToClipboard(shortcode);
            showMessage('Shortcode copied to clipboard!');
        });
    }

    /**
     * Initialize modal handlers
     */
    function initModalHandlers() {
        // Add new calculator
        $('#calxiform-add-new-calculator').on('click', function() {
            openModal(false);
        });

        // Close modal
        $('.calxiform-modal-close, #calxiform-cancel-calculator').on('click', function() {
            closeModal();
        });

        // Close on outside click
        $('.calxiform-modal').on('click', function(e) {
            if ($(e.target).hasClass('calxiform-modal')) {
                closeModal();
            }
        });

        // Save calculator
        $('#calxiform-save-calculator').on('click', function() {
            saveCalculator();
        });
    }

    /**
     * Initialize form handlers
     */
    function initFormHandlers() {
        // Auto-generate shortcode from name
        $('#calxiform-calculator-name').on('blur', function() {
            const shortcodeField = $('#calxiform-calculator-shortcode');
            if (!shortcodeField.val() || !isEditMode) {
                const shortcode = $(this).val()
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, '');
                shortcodeField.val(shortcode);
                updateShortcodePreview(shortcode);
            }
        });

        // Update shortcode preview
        $('#calxiform-calculator-shortcode').on('input', function() {
            updateShortcodePreview($(this).val());
        });
    }

    /**
     * Open modal
     */
    function openModal(editMode = false) {
        isEditMode = editMode;
        $('#calxiform-modal-title').text(editMode ? 'Edit Calculator' : 'Add New Calculator');

        // Hide any existing modal messages
        $('#calxiform-modal-message').hide();

        // Only reset form in create mode
        if (!editMode) {
            $('#calxiform-calculator-form')[0].reset();
            $('#calxiform-calculator-id').val('');
            $('#calxiform-shortcode-preview').hide();
        }

        $('.calxiform-modal').fadeIn(300);
    }

    /**
     * Close modal
     */
    function closeModal() {
        $('.calxiform-modal').fadeOut(300);
        $('#calxiform-calculator-form')[0].reset();
        isEditMode = false;
    }

    /**
     * Edit calculator
     */
    function editCalculator(id) {
        const $button = $('.edit-calculator[data-id="' + id + '"]');
        const originalText = $button.text();

        $.ajax({
            url: calxiformAdmin.ajaxUrl,
            type: 'POST',
            data: {
                action: 'calxiform_get_calculator',
                nonce: calxiformAdmin.nonce,
                id: id
            },
            beforeSend: function() {
                $button.prop('disabled', true).html('<span class="dashicons dashicons-update-alt" style="animation: rotation 1s infinite linear;"></span>');
            },
            success: function(response) {
                if (response.success) {
                    const calc = response.data;
                    // Fill form data before opening modal
                    $('#calxiform-calculator-id').val(calc.id);
                    $('#calxiform-calculator-name').val(calc.name);
                    $('#calxiform-calculator-shortcode').val(calc.shortcode);
                    $('#calxiform-calculator-description').val(calc.description);
                    updateShortcodePreview(calc.shortcode);
                    // Open modal in edit mode
                    openModal(true);
                } else {
                    showMessage(response.data || 'Failed to load calculator', 'error');
                }
            },
            error: function() {
                showMessage('Failed to load calculator', 'error');
            },
            complete: function() {
                $button.prop('disabled', false).text(originalText);
            }
        });
    }

    /**
     * Save calculator
     */
    function saveCalculator() {
        const form = $('#calxiform-calculator-form');

        // Validate
        if (!form[0].checkValidity()) {
            form[0].reportValidity();
            return;
        }

        const data = {
            action: 'calxiform_save_calculator',
            nonce: calxiformAdmin.nonce,
            id: $('#calxiform-calculator-id').val(),
            name: $('#calxiform-calculator-name').val(),
            shortcode: $('#calxiform-calculator-shortcode').val(),
            description: $('#calxiform-calculator-description').val(),
            config: $('#calxiform-calculator-config').val() || '{}',
            source: $('#calxiform-calculator-source').val() || 'list'
        };

        $.ajax({
            url: calxiformAdmin.ajaxUrl,
            type: 'POST',
            data: data,
            beforeSend: function() {
                $('#calxiform-save-calculator').prop('disabled', true).html('<span class="dashicons dashicons-update-alt" style="animation: rotation 1s infinite linear;"></span> Saving...');
                $('#calxiform-cancel-calculator').prop('disabled', true);
                // Hide any existing modal messages
                $('#calxiform-modal-message').hide();
            },
            success: function(response) {
                if (response.success) {
                    showMessage(response.data.message);
                    closeModal();
                    dataTable.ajax.reload();
                } else {
                    // Error response - show in modal
                    const errorMsg = typeof response.data === 'string' ? response.data : (response.data || 'Failed to save calculator');
                    showMessage(errorMsg, 'error', true);
                }
            },
            error: function() {
                showMessage('Failed to save calculator', 'error', true);
            },
            complete: function() {
                $('#calxiform-save-calculator').prop('disabled', false).text('Save Calculator');
                $('#calxiform-cancel-calculator').prop('disabled', false);
            }
        });
    }

    /**
     * Delete calculators, after a confirmation that names them
     * @param {string[]} ids
     */
    function deleteCalculators(ids) {
        const rows = dataTable.rows().data().toArray().filter(row => ids.includes(String(row.id)));
        const names = rows.slice(0, 10).map(row => '- ' + row.name);
        if (rows.length > names.length) names.push('and ' + (rows.length - names.length) + ' more');

        const hasSaves = rows.some(row => Number(row.saves) > 0);
        const question = 'Delete ' + (rows.length === 1 ? 'this calculator' : 'these ' + rows.length + ' calculators') + '?\n\n' +
            names.join('\n') + (hasSaves ? '\n\nWhat users saved with ' + (rows.length === 1 ? 'it' : 'them') + ' is deleted too.' : '');

        if (!rows.length || !confirm(question)) return;

        const $buttons = $('#calxiform-bulk-apply, #calxiform-calculators-table .button').prop('disabled', true);

        $.post(calxiformAdmin.ajaxUrl, {
            action: 'calxiform_delete_calculators',
            nonce: calxiformAdmin.nonce,
            ids: ids.join(',')
        }).done(response => {
            showMessage(response.success ? response.data.message : response.data, response.success ? 'success' : 'error');
            dataTable.ajax.reload(null, false); // Stay on the page of the list
        }).fail(() => {
            showMessage('Failed to delete', 'error');
        }).always(() => {
            $buttons.prop('disabled', false);
        });
    }

    /**
     * Update shortcode preview
     */
    function updateShortcodePreview(shortcode) {
        if (shortcode) {
            $('#calxiform-shortcode-display').text('[calxiform id="' + shortcode + '"]');
            $('#calxiform-shortcode-preview').show();
        } else {
            $('#calxiform-shortcode-preview').hide();
        }
    }

    /**
     * Show message
     */
    function showMessage(message, type = 'success', inModal = false) {
        const $message = inModal ? $('#calxiform-modal-message') : $('#calxiform-calculator-message');

        if (inModal) {
            // Use custom classes for modal messages to avoid WordPress repositioning
            $message.removeClass('calxiform-success calxiform-error')
                    .addClass('calxiform-' + type)
                    .find('p').text(message);
        } else {
            // Use WordPress notice classes for main page messages
            $message.removeClass('notice-success notice-error')
                    .addClass('notice-' + type)
                    .find('p').text(message);
        }

        $message.slideDown();

        setTimeout(function() {
            $message.slideUp();
        }, 5000);
    }

    /**
     * Copy to clipboard
     */
    function copyToClipboard(text) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text);
        } else {
            // Fallback for older browsers
            const $temp = $('<textarea>');
            $('body').append($temp);
            $temp.val(text).select();
            document.execCommand('copy');
            $temp.remove();
        }
    }

    /**
     * Format date
     */
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    }

    /**
     * Escape HTML
     */
    function escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }

})(jQuery);
