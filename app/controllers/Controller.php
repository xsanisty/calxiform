<?php

use Pimple\Container;

abstract class Controller{

    protected $app;

    public function __construct(Container $app){
        $this->app = $app;
    }

    public function checkPermissionFor($permission){
        if ( !current_user_can( $permission ) )  {
            wp_die( __( 'You do not have sufficient permissions to access this page.' ) );
        }
    }
}