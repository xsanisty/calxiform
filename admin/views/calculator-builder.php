<?php
if (!defined('ABSPATH')) {
    exit;
}
?>

<div class="wrap">
    <h1 class="wp-heading-inline">Build Calculator: <?php echo esc_html($calculator->name); ?></h1>
    <hr class="wp-header-end">

    <div class="wpcalx-builder-layout">
        <!-- Main Canvas Area -->
        <div class="wpcalx-builder-main">
            <div class="wpcalx-builder-toolbar">
                <div class="wpcalx-toolbar-section">
                    <button type="button" class="button" id="wpcalx-toggle-drawer">
                        <span class="dashicons dashicons-menu"></span> Components
                    </button>
                </div>
                <div class="wpcalx-toolbar-section">
                    <a href="<?php echo admin_url('admin.php?page=wpcalx'); ?>" class="button">
                        <span class="dashicons dashicons-arrow-left-alt2"></span> Back to List
                    </a>
                    <button type="button" class="button" id="wpcalx-preview-calc">
                        <span class="dashicons dashicons-visibility"></span> Preview
                    </button>
                    <button type="button" class="button" id="wpcalx-view-json">
                        <span class="dashicons dashicons-editor-code"></span> View JSON
                    </button>
                    <button type="button" class="button button-primary" id="wpcalx-save-config">
                        <span class="dashicons dashicons-saved"></span> Save Configuration
                    </button>
                </div>
            </div>

            <!-- Preview Modal -->
            <div id="wpcalx-preview-modal" class="wpcalx-modal" style="display: none;">
                <div class="wpcalx-modal-content">
                    <div class="wpcalx-modal-header">
                        <h2>Calculator Preview</h2>
                        <span class="wpcalx-modal-close">&times;</span>
                    </div>
                    <div class="wpcalx-modal-body">
                        <div id="wpcalx-preview-content"></div>
                    </div>
                </div>
            </div>
            <!-- End Preview Modal -->

            <!-- Calculator Settings -->
            <div class="wpcalx-calculator-settings" style="background: #fff; border: 1px solid #ccd0d4; box-shadow: 0 1px 1px rgba(0,0,0,.04); margin-bottom: 20px;">
                <div class="wpcalx-settings-header" style="padding: 15px 20px; border-bottom: 1px solid #e5e5e5; cursor: pointer; display: flex; justify-content: space-between; align-items: center; user-select: none;">
                    <h3 style="margin: 0; font-size: 16px;">Calculator Settings</h3>
                    <span class="dashicons dashicons-arrow-down-alt2 wpcalx-settings-toggle"></span>
                </div>
                <div class="wpcalx-settings-content" style="padding: 20px; display: none;">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                        <div>
                            <label for="wpcalx-calculator-name" style="display: block; font-weight: 600; margin-bottom: 5px;">Calculator Name</label>
                            <input type="text" id="wpcalx-calculator-name" class="regular-text" value="<?php echo esc_attr($calculator->name); ?>" placeholder="Enter calculator name" style="width: 100%;">
                        </div>
                        <div>
                            <label for="wpcalx-calculator-shortcode" style="display: block; font-weight: 600; margin-bottom: 5px;">Shortcode</label>
                            <input type="text" id="wpcalx-calculator-shortcode" class="regular-text" value="<?php echo esc_attr($calculator->shortcode); ?>" placeholder="my-calculator" style="width: 100%;">
                            <p class="description" style="margin-top: 5px;">Use: <code>[wpcalx id="<?php echo esc_attr($calculator->shortcode); ?>"]</code></p>
                        </div>
                    </div>
                    <div style="margin-top: 15px;">
                        <label for="wpcalx-calculator-description" style="display: block; font-weight: 600; margin-bottom: 5px;">Description (Optional)</label>
                        <textarea id="wpcalx-calculator-description" class="large-text" rows="2" placeholder="Brief description of this calculator" style="width: 100%;"><?php echo esc_textarea($calculator->description); ?></textarea>
                    </div>
                </div>
            </div>

            <div class="wpcalx-canvas">
                <div class="wpcalx-canvas-header">
                    <h2>Calculator Canvas</h2>
                    <p class="description">Drag and drop components from the right panel to build your calculator</p>
                </div>
                <div class="wpcalx-canvas-body" id="wpcalx-canvas-drop-zone">
                    <div class="wpcalx-canvas-empty">
                        <span class="dashicons dashicons-plus-alt"></span>
                        <p>Drop components here to start building</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Right Drawer -->
        <div class="wpcalx-builder-drawer" id="wpcalx-drawer">
            <!-- Drawer content will be generated by the modular builder -->
        </div>
    </div>
</div>

    <!-- Hidden inputs for calculator ID and config -->
    <input type="hidden" id="wpcalx-calculator-id" value="<?php echo esc_attr($calculator->id); ?>">
    <textarea id="wpcalx-calculator-config" style="display: none;"><?php echo esc_attr($calculator->config); ?></textarea>
</div>