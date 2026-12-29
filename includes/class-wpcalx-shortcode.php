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

        if (!is_array($config)) {
            return '<div class="wpcalx-error">Invalid calculator configuration</div>';
        }

        $renderer = new WPCalx_Form_Renderer($config);

        // Started by assets/js/frontend.js
        if ($renderer->has_chart()) {
            wp_enqueue_script('chartjs');
        }

        return '<div class="wpcalx-calculator-wrapper">' . $renderer->render() . '</div>';
    }
}
