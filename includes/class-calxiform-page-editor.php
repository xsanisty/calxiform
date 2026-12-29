<?php
/**
 * Adds calculators to the page editors of WordPress
 *
 * The block editor gets a block and a toolbar button, see assets/js/block.js.
 * The classic editor gets a toolbar button, see assets/js/classic-editor.js.
 * Both buttons open the same dialog, see assets/js/insert-dialog.js.
 */

if (!defined('ABSPATH')) {
    exit;
}

class CalxiForm_Page_Editor {
    private static $instance = null;

    public static function get_instance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        add_action('init', array($this, 'register_assets'));
        add_action('init', array($this, 'register_block'));
        add_action('enqueue_block_editor_assets', array($this, 'enqueue_dialog'));
        add_action('wp_ajax_calxiform_show_calculator', array($this, 'show_calculator'));

        add_filter('mce_external_plugins', array($this, 'add_classic_plugin'));
        add_filter('mce_buttons', array($this, 'add_classic_button'));
        add_action('wp_enqueue_editor', array($this, 'enqueue_classic_dialog'));
    }

    public function register_assets() {
        wp_register_style(
            'calxiform-insert-dialog',
            CALXIFORM_PLUGIN_URL . 'assets/css/insert-dialog.css',
            array('dashicons'),
            calxiform_asset_version('assets/css/insert-dialog.css')
        );

        wp_register_script(
            'calxiform-insert-dialog',
            CALXIFORM_PLUGIN_URL . 'assets/js/insert-dialog.js',
            array(),
            calxiform_asset_version('assets/js/insert-dialog.js'),
            true
        );
    }

    /* ---------- Block editor ---------- */

    public function register_block() {
        wp_register_script(
            'calxiform-block',
            CALXIFORM_PLUGIN_URL . 'assets/js/block.js',
            array('calxiform-insert-dialog', 'wp-blocks', 'wp-block-editor', 'wp-components', 'wp-data', 'wp-element', 'wp-plugins'),
            calxiform_asset_version('assets/js/block.js'),
            true
        );

        register_block_type('calxiform/calculator', array(
            'api_version' => 3,
            'title' => 'Calculator',
            'description' => 'A calculator made with CalxiForm',
            'category' => 'widgets',
            'icon' => 'calculator',
            'keywords' => array('calxiform', 'calx', 'formula', 'calculator'),
            'attributes' => array('id' => array('type' => 'string', 'default' => '')),
            'editor_script' => 'calxiform-block',
            'render_callback' => array($this, 'render_block'),
        ));
    }

    public function render_block($attributes) {
        return empty($attributes['id']) ? '' : CalxiForm_Shortcode::get_instance()->render_calculator($attributes);
    }

    /**
     * Page with a saved calculator, for the frame in the block
     */
    public function show_calculator() {
        check_ajax_referer('calxiform_show_calculator');

        if (!current_user_can('edit_posts')) {
            wp_die('Unauthorized');
        }

        $id = isset($_GET['id']) ? sanitize_text_field(wp_unslash($_GET['id'])) : '';

        CalxiForm::get_instance()->enqueue_frontend_assets();
        $calculator = CalxiForm_Shortcode::get_instance()->render($id, true);

        header('Content-Type: text/html; charset=utf-8');
        include CALXIFORM_PLUGIN_DIR . 'admin/views/calculator-preview.php';
        ?>
        <script>
            // The block makes its frame as high as the calculator
            new ResizeObserver(function() {
                parent.postMessage({ calxiformHeight: document.documentElement.offsetHeight + 16 }, location.origin);
            }).observe(document.body);
        </script>
        <?php
        exit;
    }

    /* ---------- Classic editor ---------- */

    public function add_classic_plugin($plugins) {
        if ($this->has_classic_button()) {
            $plugins['calxiform'] = CALXIFORM_PLUGIN_URL . 'assets/js/classic-editor.js?ver=' . calxiform_asset_version('assets/js/classic-editor.js');
        }

        return $plugins;
    }

    public function add_classic_button($buttons) {
        if ($this->has_classic_button()) {
            $buttons[] = 'calxiform';
        }

        return $buttons;
    }

    public function enqueue_classic_dialog() {
        if ($this->has_classic_button()) {
            $this->enqueue_dialog();
        }
    }

    /**
     * Not in the builder, a text in a calculator can't have a calculator
     */
    private function has_classic_button() {
        return is_admin() && current_user_can('edit_posts') && (!isset($_GET['page']) || $_GET['page'] !== 'calxiform-build');
    }

    /* ---------- Both ---------- */

    public function enqueue_dialog() {
        // A page can have several editors, the data is needed once
        if (wp_script_is('calxiform-insert-dialog', 'enqueued')) {
            return;
        }

        wp_enqueue_style('calxiform-insert-dialog');
        wp_enqueue_script('calxiform-insert-dialog');
        wp_add_inline_script('calxiform-insert-dialog', $this->editor_data(), 'before');
    }

    /**
     * Script with the calculators to choose from
     */
    private function editor_data() {
        $calculators = array();
        foreach (CalxiForm_Database::get_instance()->get_all_calculators() as $calculator) {
            $calculators[] = array(
                'id' => $calculator->shortcode,
                'name' => $calculator->name,
                'description' => (string) $calculator->description,
            );
        }

        $can_manage = current_user_can('manage_options');

        return 'window.calxiformEditor = ' . wp_json_encode(array(
            'calculators' => $calculators,
            'previewUrl' => add_query_arg(array(
                'action' => 'calxiform_show_calculator',
                '_ajax_nonce' => wp_create_nonce('calxiform_show_calculator'),
            ), admin_url('admin-ajax.php')),
            'manageUrl' => $can_manage ? admin_url('admin.php?page=calxiform') : '',
        ), JSON_HEX_TAG) . ';';
    }
}
