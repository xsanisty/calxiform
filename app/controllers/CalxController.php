<?php

class CalxController extends Controller{

    public function index(){
        $this->checkPermissionFor('manage_options');

        $forms = $this->app['db']->get_results("select id, form_name from wp_calx_form_list");
        $this->app['view']->display('form_list', array(
            'forms'     => $forms,
            'builderUrl'=> add_query_arg(array('page' => 'calx-builder'), admin_url('admin.php')),
        ));
    }

    public function settings(){
        $this->checkPermissionFor('manage_options');
        $this->app['view']->display('form_settings');
    }

    public function saveSettings(){
        echo 'settings saved';
        wp_die();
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

        $formId = (int) $_GET['form_id'];
        $this->app['view']->display('form_builder', [
            'calxUrl'       => add_query_arg(array('page' => 'calx-root'), admin_url('admin.php')),
            'adminUrl'      => admin_url('admin.php'),
        ]);
    }

    public function saveForm(){
        echo 'form saved';
        wp_die();
    }
}