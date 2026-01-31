<?php
/**
 * Shortcode handler for WPCalx
 */

if (!defined('ABSPATH')) {
    exit;
}

class WPCalx_Shortcode {
    private static $instance = null;

    public static function get_instance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        add_shortcode('wpcalx', array($this, 'render_calculator'));
    }

    /**
     * Render calculator shortcode
     *
     * Usage: [wpcalx id="calculator-slug"]
     */
    public function render_calculator($atts) {
        $atts = shortcode_atts(
            array(
                'id' => '',
            ),
            $atts,
            'wpcalx'
        );

        if (empty($atts['id'])) {
            return '<div class="wpcalx-error">Calculator ID is required</div>';
        }

        $db = WPCalx_Database::get_instance();
        $calculator = $db->get_calculator_by_shortcode($atts['id']);

        if (!$calculator) {
            return '<div class="wpcalx-error">Calculator not found</div>';
        }

        $config = json_decode($calculator->config, true);

        if (empty($config) || !is_array($config)) {
            return '<div class="wpcalx-error">Invalid calculator configuration</div>';
        }

        // Use the form renderer to generate HTML
        $renderer = new WPCalx_Form_Renderer($calculator->id, $config);
        $formHtml = $renderer->render();

        ob_start();
        ?>
        <div class="wpcalx-calculator-wrapper" data-calculator-id="<?php echo esc_attr($calculator->id); ?>">
            <?php echo $formHtml; ?>
        </div>
        <script type="text/javascript">
        (function() {
            if (typeof jQuery === 'undefined') {
                console.error('WPCalx: jQuery is required');
                return;
            }

            // Initialize calculator with CalxJS
            jQuery(document).ready(function($) {
                var $calculator = $('[data-calculator-id="<?php echo esc_js($calculator->id); ?>"]');
                var $form = $calculator.find('.wpcalx-form');

                if (typeof $.fn.calx !== 'undefined') {
                    // Initialize Calx on the form
                    $form.calx();

                    // Handle slider value display
                    $form.find('.wpcalx-slider[data-show-value="true"]').on('input', function() {
                        var $slider = $(this);
                        var $valueDisplay = $slider.closest('.wpcalx-field').find('.wpcalx-slider-value');
                        $valueDisplay.text($slider.val());
                    });

                    console.log('WPCalx: Calculator initialized', $form);
                } else {
                    console.error('WPCalx: CalxJS library not loaded');
                }
            });
        })();
        </script>
        <?php
        return ob_get_clean();
    }

    /**
     * Render calculator HTML from config
     * @deprecated Use WPCalx_Form_Renderer instead
     */
    private function render_calculator_html($config) {
        if (empty($config['html'])) {
            return '<div class="wpcalx-placeholder">Calculator configuration is empty</div>';
        }

        return wp_kses_post($config['html']);
    }
}
