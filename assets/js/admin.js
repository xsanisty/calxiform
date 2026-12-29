/**
 * Admin JavaScript for WPCalx
 */

(function($) {
    'use strict';

    let dataTable;
    let isEditMode = false;

    $(document).ready(function() {
        initDataTable();
        initModalHandlers();
        initFormHandlers();
        initUsageChart();
    });

    /**
     * Chart on the usage page
     */
    function initUsageChart() {
        const canvas = document.getElementById('wpcalx-usage-chart');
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
     * Initialize DataTable
     */
    function initDataTable() {
        if (!$('#wpcalx-calculators-table').length) {
            return;
        }

        dataTable = $('#wpcalx-calculators-table').DataTable({
            ajax: {
                url: wpcalxAdmin.ajaxUrl,
                type: 'POST',
                data: {
                    action: 'wpcalx_get_calculators',
                    nonce: wpcalxAdmin.nonce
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
                        return '<code>[wpcalx id="' + escapeHtml(data) + '"]</code> ' +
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
                               '<a class="button button-small" href="' + escapeHtml(wpcalxAdmin.savedPageUrl) + '&amp;id=' + row.id + '">Saved Data (' + row.saves + ')</a> ' +
                               '<button type="button" class="button button-small button-link-delete delete-calculator" data-id="' + row.id + '">Delete</button>' +
                               '</div>';
                    }
                }
            ],
            order: [[4, 'desc']],
            pageLength: 10,
            language: {
                emptyTable: 'No calculators found. Click "Add New" to create your first calculator.'
            }
        });

        // Handle action buttons
        $('#wpcalx-calculators-table').on('click', '.build-calculator', function() {
            const id = $(this).data('id');
            window.location.href = wpcalxAdmin.buildPageUrl + '&id=' + id;
        });

        $('#wpcalx-calculators-table').on('click', '.edit-calculator', function() {
            const id = $(this).data('id');
            editCalculator(id);
        });

        $('#wpcalx-calculators-table').on('click', '.delete-calculator', function() {
            const id = $(this).data('id');
            deleteCalculator(id);
        });

        $('#wpcalx-calculators-table').on('click', '.copy-shortcode', function() {
            const shortcode = '[wpcalx id="' + $(this).data('shortcode') + '"]';
            copyToClipboard(shortcode);
            showMessage('Shortcode copied to clipboard!');
        });
    }

    /**
     * Initialize modal handlers
     */
    function initModalHandlers() {
        // Add new calculator
        $('#wpcalx-add-new-calculator').on('click', function() {
            openModal(false);
        });

        // Close modal
        $('.wpcalx-modal-close, #wpcalx-cancel-calculator').on('click', function() {
            closeModal();
        });

        // Close on outside click
        $('.wpcalx-modal').on('click', function(e) {
            if ($(e.target).hasClass('wpcalx-modal')) {
                closeModal();
            }
        });

        // Save calculator
        $('#wpcalx-save-calculator').on('click', function() {
            saveCalculator();
        });
    }

    /**
     * Initialize form handlers
     */
    function initFormHandlers() {
        // Auto-generate shortcode from name
        $('#wpcalx-calculator-name').on('blur', function() {
            const shortcodeField = $('#wpcalx-calculator-shortcode');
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
        $('#wpcalx-calculator-shortcode').on('input', function() {
            updateShortcodePreview($(this).val());
        });
    }

    /**
     * Open modal
     */
    function openModal(editMode = false) {
        isEditMode = editMode;
        $('#wpcalx-modal-title').text(editMode ? 'Edit Calculator' : 'Add New Calculator');

        // Hide any existing modal messages
        $('#wpcalx-modal-message').hide();

        // Only reset form in create mode
        if (!editMode) {
            $('#wpcalx-calculator-form')[0].reset();
            $('#wpcalx-calculator-id').val('');
            $('#wpcalx-shortcode-preview').hide();
        }

        $('.wpcalx-modal').fadeIn(300);
    }

    /**
     * Close modal
     */
    function closeModal() {
        $('.wpcalx-modal').fadeOut(300);
        $('#wpcalx-calculator-form')[0].reset();
        isEditMode = false;
    }

    /**
     * Edit calculator
     */
    function editCalculator(id) {
        const $button = $('.edit-calculator[data-id="' + id + '"]');
        const originalText = $button.text();

        $.ajax({
            url: wpcalxAdmin.ajaxUrl,
            type: 'POST',
            data: {
                action: 'wpcalx_get_calculator',
                nonce: wpcalxAdmin.nonce,
                id: id
            },
            beforeSend: function() {
                $button.prop('disabled', true).html('<span class="dashicons dashicons-update-alt" style="animation: rotation 1s infinite linear;"></span>');
            },
            success: function(response) {
                if (response.success) {
                    const calc = response.data;
                    // Fill form data before opening modal
                    $('#wpcalx-calculator-id').val(calc.id);
                    $('#wpcalx-calculator-name').val(calc.name);
                    $('#wpcalx-calculator-shortcode').val(calc.shortcode);
                    $('#wpcalx-calculator-description').val(calc.description);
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
        const form = $('#wpcalx-calculator-form');

        // Validate
        if (!form[0].checkValidity()) {
            form[0].reportValidity();
            return;
        }

        const data = {
            action: 'wpcalx_save_calculator',
            nonce: wpcalxAdmin.nonce,
            id: $('#wpcalx-calculator-id').val(),
            name: $('#wpcalx-calculator-name').val(),
            shortcode: $('#wpcalx-calculator-shortcode').val(),
            description: $('#wpcalx-calculator-description').val(),
            config: $('#wpcalx-calculator-config').val() || '{}',
            source: $('#wpcalx-calculator-source').val() || 'list'
        };

        $.ajax({
            url: wpcalxAdmin.ajaxUrl,
            type: 'POST',
            data: data,
            beforeSend: function() {
                $('#wpcalx-save-calculator').prop('disabled', true).html('<span class="dashicons dashicons-update-alt" style="animation: rotation 1s infinite linear;"></span> Saving...');
                $('#wpcalx-cancel-calculator').prop('disabled', true);
                // Hide any existing modal messages
                $('#wpcalx-modal-message').hide();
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
                $('#wpcalx-save-calculator').prop('disabled', false).text('Save Calculator');
                $('#wpcalx-cancel-calculator').prop('disabled', false);
            }
        });
    }

    /**
     * Delete calculator
     */
    function deleteCalculator(id) {
        if (!confirm('Are you sure you want to delete this calculator?')) {
            return;
        }

        const $button = $('.delete-calculator[data-id="' + id + '"]');
        const originalText = $button.text();

        $.ajax({
            url: wpcalxAdmin.ajaxUrl,
            type: 'POST',
            data: {
                action: 'wpcalx_delete_calculator',
                nonce: wpcalxAdmin.nonce,
                id: id
            },
            beforeSend: function() {
                $button.prop('disabled', true).html('<span class="dashicons dashicons-update-alt" style="animation: rotation 1s infinite linear;"></span>');
                // Disable edit button for this row as well
                $('.edit-calculator[data-id="' + id + '"]').prop('disabled', true);
            },
            success: function(response) {
                if (response.success) {
                    showMessage(response.data.message);
                    dataTable.ajax.reload();
                } else {
                    showMessage(response.data || 'Failed to delete calculator', 'error');
                }
            },
            error: function() {
                showMessage('Failed to delete calculator', 'error');
            },
            complete: function() {
                // Re-enable will happen automatically on table reload
                // If error, restore button state
                $button.prop('disabled', false).text(originalText);
                $('.edit-calculator[data-id="' + id + '"]').prop('disabled', false);
            }
        });
    }

    /**
     * Update shortcode preview
     */
    function updateShortcodePreview(shortcode) {
        if (shortcode) {
            $('#wpcalx-shortcode-display').text('[wpcalx id="' + shortcode + '"]');
            $('#wpcalx-shortcode-preview').show();
        } else {
            $('#wpcalx-shortcode-preview').hide();
        }
    }

    /**
     * Show message
     */
    function showMessage(message, type = 'success', inModal = false) {
        const $message = inModal ? $('#wpcalx-modal-message') : $('#wpcalx-calculator-message');

        if (inModal) {
            // Use custom classes for modal messages to avoid WordPress repositioning
            $message.removeClass('wpcalx-success wpcalx-error')
                    .addClass('wpcalx-' + type)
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
