<?php
/**
 * Plugin Name: Calx
 * Plugin URI: http://www.xsanisty.com/product/wordpress-calx
 * Description: A Wordpress plugin for building calculation form and embedded calculator.
 * Version: 1.0.0
 * Author: Xsanisty
 * Author URI: http://www.xsanisty.com
 * License: Propietary
 */


/** initialize plugin class */

define('CALX_PATH', plugin_dir_path(__FILE__));
define('CALX_VENDOR_PATH', CALX_PATH.'vendor/');
define('CALX_URL', plugins_url().'/');

$app = require_once 'app/start/bootstrap.php';
$app->run();