<?php

require_once CALX_VENDOR_PATH.'autoload.php';

/*

$calx = new Calx();
$calx->setPath(CALX_PATH);
$calx->setUrl(CALX_URL.'/calx/');

/** prepare ajax handler
$calxAjax = new CalxAjax();
$calxAjax->setDatabase($wpdb);

if($_POST && is_admin()){
    $calx->notify('some data posted');
}

/** register plugin to admin dashboard
add_action( 'admin_menu', array($calx, 'addMenu') );
add_action( 'admin_enqueue_scripts', array($calx, 'loadScript') );
add_action( 'admin_init', array($calx, 'loadStyle') );

/** register ajax handler
add_action( 'wp_ajax_calx_save_form', array($calxAjax, 'saveForm'));

/** short code register
add_shortcode( 'calxform', array($calx, 'render') );
*/


$calx = new CalxApplication;

$calx['path.view']  = CALX_PATH.'app/views';
$calx['path.asset'] = CALX_URL.'/calx/assets';

$calx->setup();

return $calx;
