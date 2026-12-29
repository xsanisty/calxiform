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

        return $this->render($atts['id']);
    }

    /**
     * @param string $id      ID in the shortcode
     * @param bool   $preview A preview is not counted, and its values can't be saved
     */
    public function render($id, $preview = false) {
        if (empty($id)) {
            return '<div class="wpcalx-error">Calculator ID is required</div>';
        }

        $db = WPCalx_Database::get_instance();
        $calculator = $db->get_calculator_by_shortcode($id);

        if (!$calculator) {
            return '<div class="wpcalx-error">Calculator not found</div>';
        }

        $config = json_decode($calculator->config, true);

        if (!is_array($config)) {
            return '<div class="wpcalx-error">Invalid calculator configuration</div>';
        }

        $renderer = new WPCalx_Form_Renderer($config, $calculator->name, $preview ? 0 : $calculator->id);

        if ($renderer->has_chart()) {
            wp_enqueue_script('chartjs');
        }

        if ($renderer->has_buttons() || isset($_GET['wpcalx_saved'])) {
            wp_enqueue_script('wpcalx-buttons');
        }

        return $renderer->render_calculator();
    }
}
