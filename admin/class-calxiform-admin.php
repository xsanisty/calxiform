<?php
/**
 * Admin functionality for CalxiForm
 */

if (!defined('ABSPATH')) {
    exit;
}

class CalxiForm_Admin {
    private static $instance = null;

    public static function get_instance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        add_action('admin_menu', array($this, 'add_admin_menu'));
        add_action('admin_enqueue_scripts', array($this, 'enqueue_admin_assets'));
        add_action('admin_post_calxiform_save_calculator', array($this, 'save_calculator'));
        add_action('admin_post_calxiform_delete_calculator', array($this, 'delete_calculator'));

        // Ajax handlers
        add_action('wp_ajax_calxiform_get_calculators', array($this, 'ajax_get_calculators'));
        add_action('wp_ajax_calxiform_get_calculator', array($this, 'ajax_get_calculator'));
        add_action('wp_ajax_calxiform_save_calculator', array($this, 'ajax_save_calculator'));
        add_action('wp_ajax_calxiform_preview_calculator', array($this, 'ajax_preview_calculator'));
        add_action('wp_ajax_calxiform_delete_calculator', array($this, 'ajax_delete_calculator'));
    }

    public function add_admin_menu() {
        add_menu_page(
            'CalxiForm',
            'CalxiForm',
            'manage_options',
            'calxiform',
            array($this, 'render_calculator_list'),
            'dashicons-calculator',
            30
        );

        add_submenu_page(
            'calxiform',
            'All Calculators',
            'All Calculators',
            'manage_options',
            'calxiform',
            array($this, 'render_calculator_list')
        );

        add_submenu_page(
            'calxiform',
            'Add New Calculator',
            'Add New',
            'manage_options',
            'calxiform-new',
            array($this, 'render_calculator_form')
        );

        add_submenu_page(
            'calxiform',
            'CalxiForm Usage',
            'Usage',
            'manage_options',
            'calxiform-usage',
            array($this, 'render_usage')
        );

        add_submenu_page(
            'calxiform',
            'CalxiForm Documentation',
            'Documentation',
            'manage_options',
            'calxiform-documentation',
            array($this, 'render_documentation')
        );

        add_submenu_page(
            null, // Hidden from menu
            'Build Calculator',
            'Build Calculator',
            'manage_options',
            'calxiform-build',
            array($this, 'render_calculator_builder')
        );
    }

    public function enqueue_admin_assets($hook) {
        if (strpos($hook, 'calxiform') === false) {
            return;
        }

        // Enqueue DataTables
        wp_enqueue_style(
            'datatables',
            CALXIFORM_PLUGIN_URL . 'assets/vendor/datatables/jquery.dataTables.min.css',
            array(),
            '1.13.7'
        );

        wp_enqueue_script(
            'datatables',
            CALXIFORM_PLUGIN_URL . 'assets/vendor/datatables/jquery.dataTables.min.js',
            array('jquery'),
            '1.13.7',
            true
        );

        // Enqueue CalxJS
        wp_enqueue_script(
            'calx-js',
            CALXIFORM_PLUGIN_URL . 'assets/js/calx.js',
            array(),
            calxiform_asset_version('assets/js/calx.js'),
            true
        );

        // Enqueue admin CSS
        wp_enqueue_style(
            'calxiform-admin',
            CALXIFORM_PLUGIN_URL . 'assets/css/admin.css',
            array('datatables'),
            calxiform_asset_version('assets/css/admin.css')
        );

        // Enqueue admin JS
        wp_enqueue_script(
            'calxiform-admin',
            CALXIFORM_PLUGIN_URL . 'assets/js/admin.js',
            array('jquery', 'datatables', 'calx-js'),
            calxiform_asset_version('assets/js/admin.js'),
            true
        );

        // Styles of the list of saved calculators, which is also on the site
        if (strpos($hook, 'calxiform-saved') !== false) {
            wp_enqueue_style('calxiform-frontend', CALXIFORM_PLUGIN_URL . 'assets/css/frontend.css', array(), calxiform_asset_version('assets/css/frontend.css'));
        }

        if (strpos($hook, 'calxiform-usage') !== false) {
            wp_enqueue_script('chartjs', CALXIFORM_PLUGIN_URL . 'assets/js/chart.js', array(), calxiform_asset_version('assets/js/chart.js'), true);
        }

        // Enqueue builder JS only on builder page
        if ($hook === 'admin_page_calxiform-build') {
            // Enqueue WordPress editor (TinyMCE) for WYSIWYG support
            wp_enqueue_editor();

            // CodeMirror, the code editor
            $codemirror = CALXIFORM_PLUGIN_URL . 'assets/vendor/codemirror/';
            wp_enqueue_style('codemirror', $codemirror . 'codemirror.min.css', array(), '5.65.16');
            wp_enqueue_style('codemirror-hint', $codemirror . 'show-hint.min.css', array('codemirror'), '5.65.16');
            wp_enqueue_script('codemirror', $codemirror . 'codemirror.min.js', array(), '5.65.16', true);

            foreach (array('javascript', 'closebrackets', 'matchbrackets', 'show-hint', 'javascript-hint') as $addon) {
                wp_enqueue_script('codemirror-' . $addon, $codemirror . $addon . '.min.js', array('codemirror'), '5.65.16', true);
            }

            wp_enqueue_style(
                'calxiform-builder',
                CALXIFORM_PLUGIN_URL . 'assets/css/builder.css',
                array('codemirror'),
                calxiform_asset_version('assets/css/builder.css')
            );

            // Enqueue Chart.js for chart components
            wp_enqueue_script(
                'chartjs',
                CALXIFORM_PLUGIN_URL . 'assets/js/chart.js',
                array(),
                calxiform_asset_version('assets/js/chart.js'),
                true
            );

            // Enqueue modular builder (ES6 modules)
            wp_enqueue_script(
                'calxiform-builder',
                CALXIFORM_PLUGIN_URL . 'assets/js/builder/builder-init.js',
                array('jquery', 'chartjs'),
                calxiform_asset_version('assets/js/builder/builder-init.js'),
                true
            );

            add_action('admin_head', array($this, 'print_builder_import_map'), 1);

            // Set script as module
            add_filter('script_loader_tag', function($tag, $handle) {
                if ('calxiform-builder' === $handle) {
                    $tag = str_replace(' src', ' type="module" src', $tag);
                }
                return $tag;
            }, 10, 2);
        }

        // Localize script with Ajax URL and nonce
        wp_localize_script('calxiform-admin', 'calxiformAdmin', array(
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('calxiform_ajax_nonce'),
            'buildPageUrl' => admin_url('admin.php?page=calxiform-build'),
            'savedPageUrl' => admin_url('admin.php?page=calxiform-saved-data'),
            'canEditFunctions' => current_user_can('unfiltered_html')
        ));
    }

    /**
     * Add a version to the modules that builder-init.js imports, browsers would keep old ones otherwise
     */
    public function print_builder_import_map() {
        $imports = array();

        foreach (array('components', 'core', 'editor', 'preview', 'utils') as $folder) {
            foreach (glob(CALXIFORM_PLUGIN_DIR . 'assets/js/builder/' . $folder . '/*.js') as $file) {
                $path = 'assets/js/builder/' . $folder . '/' . basename($file);
                $url = CALXIFORM_PLUGIN_URL . $path;
                $imports[$url] = $url . '?ver=' . calxiform_asset_version($path);
            }
        }

        echo '<script type="importmap">' . wp_json_encode(array('imports' => $imports)) . "</script>\n";
    }

    public function render_calculator_list() {
        $db = CalxiForm_Database::get_instance();
        $calculators = $db->get_all_calculators();

        include CALXIFORM_PLUGIN_DIR . 'admin/views/calculator-list.php';
    }

    /**
     * Sections of the documentation, each has a file in admin/views/documentation/
     */
    private function documentation_sections() {
        return array(
            'getting-started' => array('title' => 'Getting started', 'description' => 'Make a calculator and put it on a page'),
            'formulas' => array('title' => 'Formulas', 'description' => 'Names, operators and values'),
            'functions' => array('title' => 'Functions', 'description' => 'SUM, IF, PMT and others, with examples'),
            'tables-and-charts' => array('title' => 'Tables and charts', 'description' => 'Cells, their addresses and chart series'),
            'labels-and-layout' => array('title' => 'Labels and layout', 'description' => 'Label positions, increments and rows'),
            'buttons' => array('title' => 'Buttons', 'description' => 'Reset, save, print and what is used'),
            'conditional-formatting' => array('title' => 'Conditional formatting', 'description' => 'Colors that depend on the value'),
            'formula-settings' => array('title' => 'Variables, ranges and functions', 'description' => 'Names and functions of your own'),
            'circular-references' => array('title' => 'Circular references', 'description' => 'Formulas that depend on each other'),
            'errors' => array('title' => 'When something is wrong', 'description' => 'What the errors mean'),
        );
    }

    private function documentation_url($slug) {
        return admin_url('admin.php?page=calxiform-documentation&section=' . $slug);
    }

    /**
     * Show a screenshot from assets/images/documentation/
     */
    private function documentation_image($name, $alt) {
        $path = 'assets/images/documentation/' . $name . '.webp';
        list($width, $height) = getimagesize(CALXIFORM_PLUGIN_DIR . $path);

        // The screenshots have 1.5 pixels for each pixel on the page
        printf(
            '<img src="%s" alt="%s" width="%d" height="%d" loading="lazy">',
            esc_url(CALXIFORM_PLUGIN_URL . $path . '?ver=' . calxiform_asset_version($path)),
            esc_attr($alt),
            (int) round($width / 1.5),
            (int) round($height / 1.5)
        );
    }

    public function render_documentation() {
        $sections = $this->documentation_sections();
        $current = isset($_GET['section']) ? sanitize_key($_GET['section']) : '';

        if (!isset($sections[$current])) {
            $current = 'getting-started';
        }

        include CALXIFORM_PLUGIN_DIR . 'admin/views/documentation.php';
    }

    public function render_usage() {
        $period = isset($_GET['days']) ? min(365, max(1, intval($_GET['days']))) : 30;
        $days = CalxiForm_Usage::get_instance()->get_days($period);
        $totals = CalxiForm_Usage::get_instance()->get_totals(key($days));
        $calculators = CalxiForm_Database::get_instance()->get_all_calculators();

        include CALXIFORM_PLUGIN_DIR . 'admin/views/usage.php';
    }

    public function render_calculator_form() {
        $calculator = null;

        if (isset($_GET['id'])) {
            $db = CalxiForm_Database::get_instance();
            $calculator = $db->get_calculator(intval($_GET['id']));
        }

        include CALXIFORM_PLUGIN_DIR . 'admin/views/calculator-form.php';
    }

    public function render_calculator_builder() {
        $calculator = null;

        if (isset($_GET['id'])) {
            $db = CalxiForm_Database::get_instance();
            $calculator = $db->get_calculator(intval($_GET['id']));

            if (!$calculator) {
                wp_die('Calculator not found');
            }
        } else {
            wp_die('Calculator ID is required');
        }

        // Add body class for builder page
        add_filter('admin_body_class', function($classes) {
            return $classes . ' calxiform-page';
        });

        include CALXIFORM_PLUGIN_DIR . 'admin/views/calculator-builder.php';
    }

    public function save_calculator() {
        check_admin_referer('calxiform_save_calculator');

        if (!current_user_can('manage_options')) {
            wp_die('Unauthorized');
        }

        $db = CalxiForm_Database::get_instance();

        if (!isset($_POST['name'], $_POST['description'], $_POST['shortcode'])) {
            wp_die('The form is not complete');
        }

        $data = array(
            'name' => sanitize_text_field(wp_unslash($_POST['name'])),
            'description' => sanitize_textarea_field(wp_unslash($_POST['description'])),
            'shortcode' => sanitize_text_field(wp_unslash($_POST['shortcode']))
        );

        // Check for duplicate shortcode
        $existing = $db->get_calculator_by_shortcode($data['shortcode']);
        if ($existing && (empty($_POST['calculator_id']) || $existing->id != intval($_POST['calculator_id']))) {
            wp_die('A calculator with this shortcode already exists. Please use a different shortcode.');
        }

        if (isset($_POST['calculator_id']) && !empty($_POST['calculator_id'])) {
            // When editing from the form, only update name, description, and shortcode
            // Config should only be updated from the builder
            $db->update_calculator(intval($_POST['calculator_id']), $data);
            $message = 'Calculator updated successfully';
        } else {
            // When creating new, include default empty config
            $data['config'] = '{"components":[]}';
            $db->create_calculator($data);
            $message = 'Calculator created successfully';
        }

        wp_safe_redirect(add_query_arg(array('page' => 'calxiform', 'message' => $message), admin_url('admin.php')));
        exit;
    }

    public function delete_calculator() {
        check_admin_referer('calxiform_delete_calculator');

        if (!current_user_can('manage_options')) {
            wp_die('Unauthorized');
        }

        $db = CalxiForm_Database::get_instance();
        $db->delete_calculator(isset($_GET['id']) ? intval($_GET['id']) : 0);

        wp_safe_redirect(add_query_arg(array('page' => 'calxiform', 'message' => 'Calculator deleted'), admin_url('admin.php')));
        exit;
    }

    /**
     * Ajax: Get all calculators
     */
    public function ajax_get_calculators() {
        check_ajax_referer('calxiform_ajax_nonce', 'nonce');

        if (!current_user_can('manage_options')) {
            wp_send_json_error('Unauthorized');
        }

        $db = CalxiForm_Database::get_instance();
        $calculators = $db->get_all_calculators();
        $usage = CalxiForm_Usage::get_instance()->get_totals();
        $saves = CalxiForm_Saves::get_instance()->get_counts();

        foreach ($calculators as $calculator) {
            unset($calculator->config); // Not shown in the list
            $calculator->usage = isset($usage[$calculator->id]) ? $usage[$calculator->id] : array_fill_keys(CalxiForm_Usage::EVENTS, 0);
            $calculator->saves = isset($saves[$calculator->id]) ? $saves[$calculator->id] : 0;
        }

        wp_send_json_success($calculators);
    }

    /**
     * Ajax: Get single calculator
     */
    public function ajax_get_calculator() {
        check_ajax_referer('calxiform_ajax_nonce', 'nonce');

        if (!current_user_can('manage_options')) {
            wp_send_json_error('Unauthorized');
        }

        $id = isset($_POST['id']) ? intval($_POST['id']) : 0;
        $db = CalxiForm_Database::get_instance();
        $calculator = $db->get_calculator($id);

        if (!$calculator) {
            wp_send_json_error('Calculator not found');
        }

        wp_send_json_success($calculator);
    }

    /**
     * Ajax: Save calculator
     */
    public function ajax_save_calculator() {
        check_ajax_referer('calxiform_ajax_nonce', 'nonce');

        if (!current_user_can('manage_options')) {
            wp_send_json_error('Unauthorized');
        }

        $db = CalxiForm_Database::get_instance();

        // Validate and sanitize JSON config
        $post = wp_unslash($_POST);
        $config = isset($post['config']) ? $post['config'] : '{}';
        // Decode to objects, as an array would turn an empty {} into []
        $config_decoded = json_decode($config);
        if (json_last_error() !== JSON_ERROR_NONE) {
            wp_send_json_error('Invalid JSON configuration');
            return;
        }
        $this->protect_functions($config_decoded, isset($post['id']) ? intval($post['id']) : 0);
        $config_sanitized = json_encode($config_decoded);

        $data = array(
            'name' => sanitize_text_field($post['name']),
            'description' => sanitize_textarea_field($post['description']),
            'shortcode' => sanitize_text_field($post['shortcode']),
        );

        if (isset($config_sanitized) ) {
            $data['config'] = $config_sanitized;
        }

        // Check for duplicate shortcode
        $existing = $db->get_calculator_by_shortcode($data['shortcode']);
        if ($existing && (empty($_POST['id']) || $existing->id != intval($_POST['id']))) {
            wp_send_json_error('A calculator with this shortcode already exists. Please use a different shortcode.');
        }

        if (!empty($_POST['id'])) {
            if (isset($_POST['source']) && $_POST['source'] === 'list') {
                // When saving from the list, only update name, description, and shortcode
                unset($data['config']);
            }

            $id = isset($_POST['id']) ? intval($_POST['id']) : 0;
            $result = $db->update_calculator($id, $data);
            $message = 'Calculator updated successfully';
        } else {
            $id = $result = $db->create_calculator($data);
            $message = 'Calculator created successfully';
        }

        if ($result === false) {
            wp_send_json_error('Failed to save calculator');
        }

        wp_send_json_success(array('id' => $id, 'message' => $message));
    }

    /**
     * Custom functions are JavaScript. Users who may not write scripts keep the saved ones,
     * on a multisite that includes the administrators of a site.
     *
     * @param object $config Configuration sent by the builder, changed in place
     * @param int    $id     Calculator that is edited, 0 for a new one
     */
    private function protect_functions($config, $id) {
        if (current_user_can('unfiltered_html') || !is_object($config)) {
            return;
        }

        $calculator = $id ? CalxiForm_Database::get_instance()->get_calculator($id) : null;
        $saved = $calculator ? json_decode($calculator->config) : null;

        if (empty($config->settings) || !is_object($config->settings)) {
            $config->settings = new stdClass();
        }
        $config->settings->functions = isset($saved->settings->functions) ? $saved->settings->functions : array();
    }

    /**
     * Ajax: Page with the calculator as the site shows it, for the preview in the builder
     */
    public function ajax_preview_calculator() {
        check_ajax_referer('calxiform_ajax_nonce', 'nonce');

        if (!current_user_can('manage_options')) {
            wp_send_json_error('Unauthorized');
        }

        $config = isset($_POST['config']) ? json_decode(wp_unslash($_POST['config'])) : null;
        if (!is_object($config)) {
            wp_send_json_error('Invalid JSON configuration');
        }

        $this->protect_functions($config, isset($_POST['id']) ? intval($_POST['id']) : 0);

        // The renderer works with arrays
        $saved = isset($_POST['id']) ? CalxiForm_Database::get_instance()->get_calculator(intval($_POST['id'])) : null;
        $renderer = new CalxiForm_Form_Renderer(json_decode(wp_json_encode($config), true), $saved ? $saved->name : '');
        $calculator = $renderer->render_calculator();

        CalxiForm::get_instance()->enqueue_frontend_assets();

        ob_start();
        include CALXIFORM_PLUGIN_DIR . 'admin/views/calculator-preview.php';
        wp_send_json_success(array('html' => ob_get_clean()));
    }

    /**
     * Ajax: Delete calculator
     */
    public function ajax_delete_calculator() {
        check_ajax_referer('calxiform_ajax_nonce', 'nonce');

        if (!current_user_can('manage_options')) {
            wp_send_json_error('Unauthorized');
        }

        $id = isset($_POST['id']) ? intval($_POST['id']) : 0;
        $db = CalxiForm_Database::get_instance();
        $result = $db->delete_calculator($id);

        if ($result === false) {
            wp_send_json_error('Failed to delete calculator');
        }

        wp_send_json_success(array('message' => 'Calculator deleted successfully'));
    }
}
