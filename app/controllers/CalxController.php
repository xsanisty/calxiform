<?php

class CalxController extends Controller{

    public function index(){
        $this->checkPermission();
        $this->app['view']->display('form_list');
    }

    public function settings(){
        $this->checkPermission();
        $this->app['view']->display('form_settings');
    }

    public function saveSettings(){

    }

    public function builder(){
        $this->checkPermission();
        $this->app['asset']->renderScript([
            'calx-jquery-calx',
            'calx-jquery-ui',
            'calx-bootstrap',
            'calx-builder'
        ]);

        $this->app['view']->display('form_builder', [
            'calxUrl' => add_query_arg(array('page' => 'calx-root'), admin_url('admin.php'))
        ]);
    }

    public function saveForm(){

    }
}