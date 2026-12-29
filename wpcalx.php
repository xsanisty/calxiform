<?php
/**
 * Plugin Name: Calxiform
 * Plugin URI: https://github.com/xsanisty/calx.js
 * Description: Build calculators with spreadsheet formulas, and put them on your pages
 * Version: 1.1.0
 * Requires at least: 6.3
 * Requires PHP: 7.4
 * Author: Sanisty
 * Author URI: https://github.com/xsanisty
 * License: MIT
 * Text Domain: calxiform
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

// Define plugin constants
define('WPCALX_VERSION', '1.1.0');
define('WPCALX_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('WPCALX_PLUGIN_URL', plugin_dir_url(__FILE__));

// Include required files
require_once WPCALX_PLUGIN_DIR . 'includes/class-wpcalx-database.php';
require_once WPCALX_PLUGIN_DIR . 'includes/class-wpcalx-samples.php';
require_once WPCALX_PLUGIN_DIR . 'includes/class-wpcalx-usage.php';
require_once WPCALX_PLUGIN_DIR . 'includes/class-wpcalx-saves.php';
require_once WPCALX_PLUGIN_DIR . 'includes/class-wpcalx-form-renderer.php';
require_once WPCALX_PLUGIN_DIR . 'includes/class-wpcalx-shortcode.php';
require_once WPCALX_PLUGIN_DIR . 'includes/class-wpcalx-page-editor.php';
require_once WPCALX_PLUGIN_DIR . 'admin/class-wpcalx-admin.php';

/**
 * Version of an asset for its URL. It changes with the file, so browsers never keep an old one.
 *
 * @param string $path Path inside the plugin
 */
function wpcalx_asset_version($path) {
    return filemtime(WPCALX_PLUGIN_DIR . $path);
}

/**
 * Main WPCalx Class
 */
class WPCalx {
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
        WPCalx_Database::get_instance();
        WPCalx_Database::maybe_upgrade();

        // Saved values and usage
        WPCalx_Usage::get_instance();
        WPCalx_Saves::get_instance();

        // Initialize shortcode
        WPCalx_Shortcode::get_instance();

        // Add calculators to the page editors
        WPCalx_Page_Editor::get_instance();

        // Initialize admin if in admin area
        if (is_admin()) {
            WPCalx_Admin::get_instance();
        }

        // Enqueue scripts and styles
        add_action('wp_enqueue_scripts', array($this, 'enqueue_frontend_assets'));
    }

    public function enqueue_frontend_assets() {
        // Enqueue Calx.js 3.1.2, the build with the jQuery plugin
        wp_enqueue_script(
            'calx-js',
            WPCALX_PLUGIN_URL . 'assets/js/calx.js',
            array('jquery'),
            wpcalx_asset_version('assets/js/calx.js'),
            true
        );

        // Chart.js 4.4.0, added by the shortcode when a calculator has a chart
        wp_register_script(
            'chartjs',
            WPCALX_PLUGIN_URL . 'assets/js/chart.js',
            array(),
            wpcalx_asset_version('assets/js/chart.js'),
            true
        );

        // Enqueue plugin CSS
        wp_enqueue_style(
            'wpcalx-frontend',
            WPCALX_PLUGIN_URL . 'assets/css/frontend.css',
            array(),
            wpcalx_asset_version('assets/css/frontend.css')
        );

        // Enqueue plugin JS
        wp_enqueue_script(
            'wpcalx-frontend',
            WPCALX_PLUGIN_URL . 'assets/js/frontend.js',
            array('calx-js'),
            wpcalx_asset_version('assets/js/frontend.js'),
            true
        );

        wp_localize_script('wpcalx-frontend', 'wpcalxFrontend', array(
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => is_user_logged_in() ? wp_create_nonce('wpcalx_saves') : '',
            'loginUrl' => wp_login_url(),
            'savedUrl' => WPCalx_Saves::get_instance()->my_url(),
            // Loaded when a visitor prints
            'pdfScripts' => array_map(function($path) {
                return WPCALX_PLUGIN_URL . $path . '?ver=' . wpcalx_asset_version($path);
            }, array('assets/vendor/jspdf/jspdf.umd.min.js', 'assets/js/pdf-renderer.js')),
        ));

        // Reset, save and print, added by the shortcode when a calculator has one of them
        wp_register_script(
            'wpcalx-buttons',
            WPCALX_PLUGIN_URL . 'assets/js/buttons.js',
            array('wpcalx-frontend'),
            wpcalx_asset_version('assets/js/buttons.js'),
            true
        );
    }

    public function activate() {
        WPCalx_Database::create_tables();
        WPCalx_Samples::install();
        flush_rewrite_rules();
    }

    public function deactivate() {
        flush_rewrite_rules();
    }
}

// Initialize the plugin
WPCalx::get_instance();
