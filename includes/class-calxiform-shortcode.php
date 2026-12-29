<?php
/**
 * Shortcode handler for CalxiForm
 */

if (!defined('ABSPATH')) {
    exit;
}

class CalxiForm_Shortcode {
    private static $instance = null;

    public static function get_instance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        add_shortcode('calxiform', array($this, 'render_calculator'));
    }

    /**
     * Render calculator shortcode
     *
     * Usage: [calxiform id="calculator-slug"]
     */
    public function render_calculator($atts) {
        $atts = shortcode_atts(
            array(
                'id' => '',
            ),
            $atts,
            'calxiform'
        );

        return $this->render($atts['id']);
    }

    /**
     * @param string $id      ID in the shortcode
     * @param bool   $preview A preview is not counted, and its values can't be saved
     */
    public function render($id, $preview = false) {
        if (empty($id)) {
            return '<div class="calxiform-error">Calculator ID is required</div>';
        }

        $db = CalxiForm_Database::get_instance();
        $calculator = $db->get_calculator_by_shortcode($id);

        if (!$calculator) {
            return '<div class="calxiform-error">Calculator not found</div>';
        }

        $config = json_decode($calculator->config, true);

        if (!is_array($config)) {
            return '<div class="calxiform-error">Invalid calculator configuration</div>';
        }

        $renderer = new CalxiForm_Form_Renderer($config, $calculator->name, $preview ? 0 : $calculator->id);

        if ($renderer->has_chart()) {
            wp_enqueue_script('chartjs');
        }

        if ($renderer->has_buttons() || isset($_GET['calxiform_saved'])) {
            wp_enqueue_script('calxiform-buttons');
        }

        return $renderer->render_calculator();
    }
}
