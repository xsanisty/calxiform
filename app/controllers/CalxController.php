<?php

class CalxController extends Controller{

    public function index(){
        $this->checkPermissionFor('manage_options');
        $this->app['view']->display('form_list');
    }

    public function settings(){
        $this->checkPermissionFor('manage_options');
        $this->app['view']->display('form_settings');
    }

    public function saveSettings(){

    }

    public function builder(){
        $this->checkPermissionFor('manage_options');
        $this->app['asset']->renderScript([
            'calx-numeral',
            'calx-jquery-calx',
            'calx-jquery-ui',
            'calx-bootstrap',
            'calx-html-minifier',
            'calx-builder'
        ]);

        $this->app['view']->display('form_builder', [
            'calxUrl' => add_query_arg(array('page' => 'calx-root'), admin_url('admin.php'))
        ]);
    }

    public function saveForm(){

    }
}