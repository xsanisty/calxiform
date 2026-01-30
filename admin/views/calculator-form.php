<?php
if (!defined('ABSPATH')) {
    exit;
}

$is_edit = isset($calculator) && $calculator;
$title = $is_edit ? 'Edit Calculator' : 'Add New Calculator';
?>

<div class="wrap">
    <h1><?php echo esc_html($title); ?></h1>

    <form method="post" action="<?php echo admin_url('admin-post.php'); ?>" id="wpcalx-calculator-form">
        <?php wp_nonce_field('wpcalx_save_calculator'); ?>
        <input type="hidden" name="action" value="wpcalx_save_calculator">
        <?php if ($is_edit): ?>
            <input type="hidden" name="calculator_id" value="<?php echo esc_attr($calculator->id); ?>">
        <?php endif; ?>

        <table class="form-table">
            <tr>
                <th scope="row">
                    <label for="calculator-name">Calculator Name *</label>
                </th>
                <td>
                    <input type="text"
                           id="calculator-name"
                           name="name"
                           class="regular-text"
                           value="<?php echo $is_edit ? esc_attr($calculator->name) : ''; ?>"
                           required>
                    <p class="description">Enter a descriptive name for this calculator</p>
                </td>
            </tr>

            <tr>
                <th scope="row">
                    <label for="calculator-shortcode">Shortcode ID *</label>
                </th>
                <td>
                    <input type="text"
                           id="calculator-shortcode"
                           name="shortcode"
                           class="regular-text"
                           value="<?php echo $is_edit ? esc_attr($calculator->shortcode) : ''; ?>"
                           pattern="[a-z0-9-]+"
                           required>
                    <p class="description">Use lowercase letters, numbers, and hyphens only (e.g., loan-calculator)</p>
                    <?php if ($is_edit): ?>
                        <p class="description"><strong>Shortcode:</strong> <code>[wpcalx id="<?php echo esc_attr($calculator->shortcode); ?>"]</code></p>
                    <?php endif; ?>
                </td>
            </tr>

            <tr>
                <th scope="row">
                    <label for="calculator-description">Description</label>
                </th>
                <td>
                    <textarea id="calculator-description"
                              name="description"
                              rows="3"
                              class="large-text"><?php echo $is_edit ? esc_textarea($calculator->description) : ''; ?></textarea>
                    <p class="description">Brief description of what this calculator does</p>
                </td>
            </tr>

            <tr>
                <th scope="row">
                    <label for="calculator-config">Calculator Configuration *</label>
                </th>
                <td>
                    <textarea id="calculator-config"
                              name="config"
                              rows="15"
                              class="large-text code"
                              required><?php echo $is_edit ? esc_textarea($calculator->config) : '{"html": "", "cells": {}}'; ?></textarea>
                    <p class="description">JSON configuration for the calculator. See documentation for format.</p>

                    <button type="button" class="button" id="preview-calculator">Preview Calculator</button>
                </td>
            </tr>
        </table>

        <div id="calculator-preview" style="display: none; margin-top: 20px; padding: 20px; background: #f9f9f9; border: 1px solid #ddd;">
            <h3>Preview</h3>
            <div id="calculator-preview-content"></div>
        </div>

        <p class="submit">
            <input type="submit" name="submit" id="submit" class="button button-primary" value="<?php echo $is_edit ? 'Update Calculator' : 'Create Calculator'; ?>">
            <a href="<?php echo admin_url('admin.php?page=wpcalx'); ?>" class="button">Cancel</a>
        </p>
    </form>
</div>

<script>
jQuery(document).ready(function($) {
    $('#preview-calculator').on('click', function() {
        var config = $('#calculator-config').val();
        try {
            var parsed = JSON.parse(config);
            $('#calculator-preview-content').html(parsed.html || '<p>No HTML content in configuration</p>');
            $('#calculator-preview').slideDown();
        } catch (e) {
            alert('Invalid JSON configuration: ' + e.message);
        }
    });
});
</script>
