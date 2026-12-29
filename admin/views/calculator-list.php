<?php
if (!defined('ABSPATH')) {
    exit;
}
?>

<div class="wrap">
    <h1 class="wp-heading-inline">Calxiform Calculators</h1>
    <button type="button" class="page-title-action" id="wpcalx-add-new-calculator">Add New</button>
    <hr class="wp-header-end">

    <div id="wpcalx-calculator-message" class="notice notice-success is-dismissible" style="display: none;">
        <p></p>
    </div>

    <table id="wpcalx-calculators-table" class="wp-list-table widefat fixed striped">
        <thead>
            <tr>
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
<div id="wpcalx-calculator-modal" class="wpcalx-modal" style="display: none;">
    <div class="wpcalx-modal-content">
        <div class="wpcalx-modal-header">
            <h2 id="wpcalx-modal-title">Add New Calculator</h2>
            <span class="wpcalx-modal-close">&times;</span>
        </div>
        <div class="wpcalx-modal-body">
            <div id="wpcalx-modal-message" style="display:none;">
                <p></p>
            </div>

            <form id="wpcalx-calculator-form">
                <input type="hidden" id="wpcalx-calculator-id" name="id">

                <table class="form-table">
                    <tr>
                        <th scope="row">
                            <label for="wpcalx-calculator-name">Calculator Name *</label>
                        </th>
                        <td>
                            <input type="text"
                                   id="wpcalx-calculator-name"
                                   name="name"
                                   class="regular-text"
                                   required>
                            <p class="description">Enter a descriptive name for this calculator</p>
                        </td>
                    </tr>

                    <tr>
                        <th scope="row">
                            <label for="wpcalx-calculator-shortcode">Shortcode ID *</label>
                        </th>
                        <td>
                            <input type="text"
                                   id="wpcalx-calculator-shortcode"
                                   name="shortcode"
                                   class="regular-text"
                                   pattern="[a-z0-9-]+"
                                   required>
                            <p class="description">Use lowercase letters, numbers, and hyphens only (e.g., loan-calculator)</p>
                            <p class="description" id="wpcalx-shortcode-preview" style="display: none;">
                                <strong>Shortcode:</strong> <code id="wpcalx-shortcode-display"></code>
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <th scope="row">
                            <label for="wpcalx-calculator-description">Description</label>
                        </th>
                        <td>
                            <textarea id="wpcalx-calculator-description"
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
                <input type="hidden" id="wpcalx-calculator-action" name="source" value="list">
                <input type="hidden" id="wpcalx-calculator-config" name="config" value='{"fields":[]}'>
            </form>
        </div>
        <div class="wpcalx-modal-footer">
            <button type="button" class="button button-primary" id="wpcalx-save-calculator">Save Calculator</button>
            <button type="button" class="button" id="wpcalx-cancel-calculator">Cancel</button>
        </div>
    </div>
