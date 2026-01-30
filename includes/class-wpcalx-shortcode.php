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

        ob_start();
        ?>
        <div class="wpcalx-calculator" data-calculator-id="<?php echo esc_attr($calculator->id); ?>">
            <div class="wpcalx-calculator-wrapper">
                <?php echo $this->render_calculator_html($config); ?>
            </div>
        </div>
        <script>
        (function() {
            var config = <?php echo $calculator->config; ?>;
            var calculatorId = '<?php echo esc_js($calculator->id); ?>';

            // Initialize calculator when DOM is ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', function() {
                    initWPCalx(calculatorId, config);
                });
            } else {
                initWPCalx(calculatorId, config);
            }
        })();
        </script>
        <?php
        return ob_get_clean();
    }

    /**
     * Render calculator HTML from config
     */
    private function render_calculator_html($config) {
        if (empty($config['html'])) {
            return '<div class="wpcalx-placeholder">Calculator configuration is empty</div>';
        }

        return wp_kses_post($config['html']);
    }
}
