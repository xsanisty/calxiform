<?php
/**
 * Plugin Name: Calx
 * Plugin URI: http://www.xsanisty.com/product/wordpress-calx
 * Description: A Wordpress plugin for building calculation form and embedded calculator.
 * Version: 1.0.0
 * Author: Ikhsan Agustian
 * Author URI: http://www.xsanisty.com
 * License: Non-Free license
 */


/** initialize plugin class */
$calx_path      = plugin_dir_path(__FILE__);
$vendor_path    = $calx_path.'vendor/';
$calx_url       = plugins_url();

require_once $calx_path.'app/start/bootstrap.php';