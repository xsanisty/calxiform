<?php
/**
 * Plugin Name: CalxiForm
 * Plugin URI: https://github.com/xsanisty/calxiform
 * Description: Build calculators with spreadsheet formulas, and put them on your pages
 * Version: 1.0.0
 * Requires at least: 6.3
 * Requires PHP: 7.4
 * Author: Xsanisty
 * Author URI: https://github.com/xsanisty
 * License: MIT
 * License URI: https://opensource.org/licenses/MIT
 * Text Domain: calxiform
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

// Define plugin constants
define('CALXIFORM_VERSION', '1.0.0');
define('CALXIFORM_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('CALXIFORM_PLUGIN_URL', plugin_dir_url(__FILE__));

// Include required files
require_once CALXIFORM_PLUGIN_DIR . 'includes/class-calxiform-database.php';
require_once CALXIFORM_PLUGIN_DIR . 'includes/class-calxiform-samples.php';
require_once CALXIFORM_PLUGIN_DIR . 'includes/class-calxiform-usage.php';
require_once CALXIFORM_PLUGIN_DIR . 'includes/class-calxiform-saves.php';
require_once CALXIFORM_PLUGIN_DIR . 'includes/class-calxiform-form-renderer.php';
require_once CALXIFORM_PLUGIN_DIR . 'includes/class-calxiform-shortcode.php';
require_once CALXIFORM_PLUGIN_DIR . 'includes/class-calxiform-page-editor.php';
require_once CALXIFORM_PLUGIN_DIR . 'includes/class-calxiform-transfer.php';
require_once CALXIFORM_PLUGIN_DIR . 'admin/class-calxiform-admin.php';

/**
 * Version of an asset for its URL. It changes with the file, so browsers never keep an old one.
 *
 * @param string $path Path inside the plugin
 */
function calxiform_asset_version($path) {
    return filemtime(CALXIFORM_PLUGIN_DIR . $path);
}

/**
 * Main CalxiForm Class
 */
class CalxiForm {
    private static $instance = null;

    public static function get_instance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        // Initialize plugin
        add_action('plugins_loaded', array($this, 'init'));

        // Register activation/deactivation hooks
        register_activation_hook(__FILE__, array($this, 'activate'));
        register_deactivation_hook(__FILE__, array($this, 'deactivate'));
    }

    public function init() {
        // Initialize database
        CalxiForm_Database::get_instance();
        CalxiForm_Database::maybe_upgrade();

        // Saved values and usage
        CalxiForm_Usage::get_instance();
        CalxiForm_Saves::get_instance();

        // Initialize shortcode
        CalxiForm_Shortcode::get_instance();

        // Add calculators to the page editors
        CalxiForm_Page_Editor::get_instance();

        // Initialize admin if in admin area
        if (is_admin()) {
            CalxiForm_Admin::get_instance();
            CalxiForm_Transfer::get_instance();
        }

        // Enqueue scripts and styles
        add_action('wp_enqueue_scripts', array($this, 'enqueue_frontend_assets'));
    }

    public function enqueue_frontend_assets() {
        // Enqueue Calx.js 3.2.0, the build with the jQuery plugin
        wp_enqueue_script(
            'calx-js',
            CALXIFORM_PLUGIN_URL . 'assets/js/calx.js',
            array('jquery'),
            calxiform_asset_version('assets/js/calx.js'),
            true
        );

        // Chart.js 4.4.0, added by the shortcode when a calculator has a chart
        wp_register_script(
            'chartjs',
            CALXIFORM_PLUGIN_URL . 'assets/js/chart.js',
            array(),
            calxiform_asset_version('assets/js/chart.js'),
            true
        );

        // Enqueue plugin CSS
        wp_enqueue_style(
            'calxiform-frontend',
            CALXIFORM_PLUGIN_URL . 'assets/css/frontend.css',
            array(),
            calxiform_asset_version('assets/css/frontend.css')
        );

        // Enqueue plugin JS
        wp_enqueue_script(
            'calxiform-frontend',
            CALXIFORM_PLUGIN_URL . 'assets/js/frontend.js',
            array('calx-js'),
            calxiform_asset_version('assets/js/frontend.js'),
            true
        );

        wp_localize_script('calxiform-frontend', 'calxiformFrontend', array(
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => is_user_logged_in() ? wp_create_nonce('calxiform_saves') : '',
            'loginUrl' => wp_login_url(),
            'savedUrl' => CalxiForm_Saves::get_instance()->my_url(),
            // Loaded when a visitor prints
            'pdfScripts' => array_map(function($path) {
                return CALXIFORM_PLUGIN_URL . $path . '?ver=' . calxiform_asset_version($path);
            }, array('assets/vendor/jspdf/jspdf.umd.min.js', 'assets/js/pdf-renderer.js')),
        ));

        // Reset, save and print, added by the shortcode when a calculator has one of them
        wp_register_script(
            'calxiform-buttons',
            CALXIFORM_PLUGIN_URL . 'assets/js/buttons.js',
            array('calxiform-frontend'),
            calxiform_asset_version('assets/js/buttons.js'),
            true
        );
    }

    public function activate() {
        CalxiForm_Database::create_tables();
        CalxiForm_Samples::install();
        flush_rewrite_rules();
    }

    public function deactivate() {
        flush_rewrite_rules();
    }
}

// Initialize the plugin
CalxiForm::get_instance();
