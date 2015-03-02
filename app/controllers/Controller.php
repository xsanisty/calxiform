<?php

use Pimple\Container;

abstract class Controller{

    protected $app;

    public function __construct(Container $app){
        $this->app = $app;
    }

    public function checkPermission(){
        if ( !current_user_can( 'manage_options' ) )  {
            wp_die( __( 'You do not have sufficient permissions to access this page.' ) );
        }
    }
}