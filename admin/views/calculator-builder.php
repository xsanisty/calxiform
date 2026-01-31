<?php
if (!defined('ABSPATH')) {
    exit;
}
?>

<div class="wrap">
    <h1 class="wp-heading-inline">Build Calculator: <?php echo esc_html($calculator->name); ?></h1>
    <hr class="wp-header-end">

    <!-- Load CodeMirror for formula syntax highlighting -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/theme/monokai.min.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/addon/hint/show-hint.min.css">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/mode/javascript/javascript.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/addon/edit/closebrackets.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/addon/edit/matchbrackets.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/addon/hint/show-hint.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/addon/hint/javascript-hint.min.js"></script>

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
            <div class="wpcalx-drawer-header">
                <h3>Components</h3>
                <button type="button" class="wpcalx-drawer-close" id="wpcalx-close-drawer">
                    <span class="dashicons dashicons-no-alt"></span>
                </button>
            </div>

            <div class="wpcalx-drawer-body">
                <!-- Component Tabs -->
                <div class="wpcalx-component-tabs">
                    <button class="wpcalx-tab-button active" data-tab="inputs">
                        <span class="dashicons dashicons-edit"></span> Inputs
                    </button>
                    <button class="wpcalx-tab-button" data-tab="outputs">
                        <span class="dashicons dashicons-chart-bar"></span> Outputs
                    </button>
                    <button class="wpcalx-tab-button" data-tab="layout">
                        <span class="dashicons dashicons-layout"></span> Layout
                    </button>
                </div>

                <!-- Inputs Tab -->
                <div class="wpcalx-tab-content active" data-tab-content="inputs">
                    <div class="wpcalx-component-section">
                        <h4>Text & Number</h4>
                        <div class="wpcalx-component-list">
                            <div class="wpcalx-component-item" draggable="true" data-type="text">
                                <span class="dashicons dashicons-edit"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Text Input</strong>
                                    <small>Single line text field</small>
                                </div>
                            </div>
                            <div class="wpcalx-component-item" draggable="true" data-type="number">
                                <span class="dashicons dashicons-calculator"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Number Input</strong>
                                    <small>Numeric input field</small>
                                </div>
                            </div>
                            <div class="wpcalx-component-item" draggable="true" data-type="currency">
                                <span class="dashicons dashicons-money-alt"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Currency Input</strong>
                                    <small>Formatted currency field</small>
                                </div>
                            </div>
                            <div class="wpcalx-component-item" draggable="true" data-type="date">
                                <span class="dashicons dashicons-calendar-alt"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Date Input</strong>
                                    <small>Date picker field</small>
                                </div>
                            </div>
                            <div class="wpcalx-component-item" draggable="true" data-type="slider">
                                <span class="dashicons dashicons-leftright"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Slider</strong>
                                    <small>Range slider input</small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="wpcalx-component-section">
                        <h4>Selection</h4>
                        <div class="wpcalx-component-list">
                            <div class="wpcalx-component-item" draggable="true" data-type="select">
                                <span class="dashicons dashicons-menu-alt"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Dropdown</strong>
                                    <small>Select from options</small>
                                </div>
                            </div>
                            <div class="wpcalx-component-item" draggable="true" data-type="radio">
                                <span class="dashicons dashicons-marker"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Radio Buttons</strong>
                                    <small>Single choice selection</small>
                                </div>
                            </div>
                            <div class="wpcalx-component-item" draggable="true" data-type="checkbox">
                                <span class="dashicons dashicons-yes"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Checkbox</strong>
                                    <small>Toggle option</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Outputs Tab -->
                <div class="wpcalx-tab-content" data-tab-content="outputs">
                    <div class="wpcalx-component-section">
                        <h4>Results</h4>
                        <div class="wpcalx-component-list">
                            <div class="wpcalx-component-item" draggable="true" data-type="result">
                                <span class="dashicons dashicons-chart-bar"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Result Field</strong>
                                    <small>Display calculation result</small>
                                </div>
                            </div>
                            <div class="wpcalx-component-item" draggable="true" data-type="display">
                                <span class="dashicons dashicons-visibility"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Display Field</strong>
                                    <small>Show computed value</small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="wpcalx-component-section">
                        <h4>Data Display</h4>
                        <div class="wpcalx-component-list">
                            <div class="wpcalx-component-item" draggable="true" data-type="table">
                                <span class="dashicons dashicons-grid-view"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Table</strong>
                                    <small>Display data in table format</small>
                                </div>
                            </div>
                            <div class="wpcalx-component-item" draggable="true" data-type="chart">
                                <span class="dashicons dashicons-chart-bar"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Chart</strong>
                                    <small>Visualize data with charts</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Layout Tab -->
                <div class="wpcalx-tab-content" data-tab-content="layout">
                    <div class="wpcalx-component-section">
                        <h4>Structure</h4>
                        <div class="wpcalx-component-list">
                            <div class="wpcalx-component-item" draggable="true" data-type="row">
                                <span class="dashicons dashicons-columns"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Row (Columns)</strong>
                                    <small>Container for columns</small>
                                </div>
                            </div>
                            <div class="wpcalx-component-item" draggable="true" data-type="section">
                                <span class="dashicons dashicons-grid-view"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Section</strong>
                                    <small>Group related fields</small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="wpcalx-component-section">
                        <h4>Content</h4>
                        <div class="wpcalx-component-list">
                            <div class="wpcalx-component-item" draggable="true" data-type="heading">
                                <span class="dashicons dashicons-editor-textcolor"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Heading</strong>
                                    <small>Section title</small>
                                </div>
                            </div>
                            <div class="wpcalx-component-item" draggable="true" data-type="paragraph">
                                <span class="dashicons dashicons-text"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Paragraph</strong>
                                    <small>Descriptive text</small>
                                </div>
                            </div>
                            <div class="wpcalx-component-item" draggable="true" data-type="divider">
                                <span class="dashicons dashicons-minus"></span>
                                <div class="wpcalx-component-info">
                                    <strong>Divider</strong>
                                    <small>Visual separator</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Hidden inputs for calculator ID and config -->
    <input type="hidden" id="wpcalx-calculator-id" value="<?php echo esc_attr($calculator->id); ?>">
    <textarea id="wpcalx-calculator-config" style="display: none;"><?php echo esc_attr($calculator->config); ?></textarea>
</div>

<script>
// Tab switching functionality
jQuery(document).ready(function($) {
    $('.wpcalx-tab-button').on('click', function() {
        const tabName = $(this).data('tab');

        // Update active states
        $('.wpcalx-tab-button').removeClass('active');
        $(this).addClass('active');

        $('.wpcalx-tab-content').removeClass('active');
        $(`.wpcalx-tab-content[data-tab-content="${tabName}"]`).addClass('active');
    });

    // Calculator Settings Toggle
    $('.wpcalx-settings-header').on('click', function() {
        const $content = $('.wpcalx-settings-content');
        const $toggle = $('.wpcalx-settings-toggle');

        $content.slideToggle(200);
        $toggle.toggleClass('dashicons-arrow-down-alt2 dashicons-arrow-up-alt2');
    });
});

// Builder functionality loaded from builder.js
</script>