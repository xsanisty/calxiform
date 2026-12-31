<?php
if (!defined('ABSPATH')) {
    exit;
}
?>

<div class="wrap">
    <h1 class="wp-heading-inline">CalxiForm Calculators</h1>
    <button type="button" class="page-title-action" id="calxiform-add-new-calculator">Add New</button>
    <button type="button" class="page-title-action" id="calxiform-import">Import</button>
    <a class="page-title-action" href="<?php echo esc_url(CalxiForm_Transfer::get_instance()->export_url()); ?>">Export All</a>
    <input type="file" id="calxiform-import-file" accept=".json,application/json" hidden>
    <hr class="wp-header-end">

    <div id="calxiform-calculator-message" class="notice notice-success is-dismissible" style="display: none;">
        <p></p>
    </div>

    <div class="calxiform-bulk">
        <label for="calxiform-bulk-action" class="screen-reader-text">Select bulk action</label>
        <select id="calxiform-bulk-action">
            <option value="">Bulk actions</option>
            <option value="export">Export</option>
            <option value="delete">Delete</option>
        </select>
        <button type="button" class="button" id="calxiform-bulk-apply">Apply</button>
        <span id="calxiform-bulk-count" aria-live="polite"></span>
    </div>

    <table id="calxiform-calculators-table" class="wp-list-table widefat fixed striped">
        <thead>
            <tr>
                <th><input type="checkbox" id="calxiform-select-all" aria-label="Select all on this page"></th>
                <th>Name</th>
                <th>Shortcode</th>
                <th>Description</th>
                <th>Usage</th>
                <th>Created</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            <!-- DataTables will populate this -->
        </tbody>
    </table>
</div>

<!-- Calculator Modal -->
<div id="calxiform-calculator-modal" class="calxiform-modal" style="display: none;">
    <div class="calxiform-modal-content">
        <div class="calxiform-modal-header">
            <h2 id="calxiform-modal-title">Add New Calculator</h2>
            <span class="calxiform-modal-close">&times;</span>
        </div>
        <div class="calxiform-modal-body">
            <div id="calxiform-modal-message" style="display:none;">
                <p></p>
            </div>

            <form id="calxiform-calculator-form">
                <input type="hidden" id="calxiform-calculator-id" name="id">

                <table class="form-table">
                    <tr>
                        <th scope="row">
                            <label for="calxiform-calculator-name">Calculator Name *</label>
                        </th>
                        <td>
                            <input type="text"
                                   id="calxiform-calculator-name"
                                   name="name"
                                   class="regular-text"
                                   required>
                            <p class="description">Enter a descriptive name for this calculator</p>
                        </td>
                    </tr>

                    <tr>
                        <th scope="row">
                            <label for="calxiform-calculator-shortcode">Shortcode ID *</label>
                        </th>
                        <td>
                            <input type="text"
                                   id="calxiform-calculator-shortcode"
                                   name="shortcode"
                                   class="regular-text"
                                   pattern="[a-z0-9-]+"
                                   required>
                            <p class="description">Use lowercase letters, numbers, and hyphens only (e.g., loan-calculator)</p>
                            <p class="description" id="calxiform-shortcode-preview" style="display: none;">
                                <strong>Shortcode:</strong> <code id="calxiform-shortcode-display"></code>
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <th scope="row">
                            <label for="calxiform-calculator-description">Description</label>
                        </th>
                        <td>
                            <textarea id="calxiform-calculator-description"
                                      name="description"
                                      rows="3"
                                      class="large-text"></textarea>
                            <p class="description">Brief description of what this calculator does</p>
                        </td>
                    </tr>
                </table>

                <p class="description" style="margin-top: 15px; padding: 10px; background: #f0f6fc; border-left: 4px solid #0073aa;">
                    <strong>Note:</strong> To configure calculator fields and formulas, use the <strong>Build</strong> button after saving.
                </p>
                <input type="hidden" id="calxiform-calculator-action" name="source" value="list">
                <input type="hidden" id="calxiform-calculator-config" name="config" value='{"fields":[]}'>
            </form>
        </div>
        <div class="calxiform-modal-footer">
            <button type="button" class="button button-primary" id="calxiform-save-calculator">Save Calculator</button>
            <button type="button" class="button" id="calxiform-cancel-calculator">Cancel</button>
        </div>
    </div>
