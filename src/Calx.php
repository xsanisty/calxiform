<?php

class Calx{
    private $path;
    private $url;
    private $notifications = array();

    /** initialize plugin */
    public function loadScript(){
        wp_register_script(
            'calx-jquery-calx',
            $this->url.'assets/js/jquery-calx-1.1.9.min.js',
            array(),
            '1.1.9',
            true
        );
        wp_register_script(
            'calx-bootstrap',
            $this->url.'assets/js/bootstrap.min.js',
            array(),
            '3.0.0',
            true
        );
        wp_register_script(
            'calx-jquery-ui',
            $this->url.'assets/js/jquery-ui-1.10.3.custom.min.js',
            array(),
            '1.10.3',
            true
        );
        wp_register_script(
            'calx-builder',
            $this->url.'assets/js/builder.js',
            array(),
            '1.0.0',
            true
        );
    }

    /** load style */
    public function loadStyle(){
        wp_register_style(
            'calx-style-admin',
            $this->url.'assets/css/calx_style.css',
            array(),
            '1.0.0',
            false
        );
        wp_register_style(
            'calx-jqueryui-admin',
            $this->url.'assets/css/jquery-ui-1.10.3.custom.min.css',
            array(),
            '1.10.3',
            false
        );
        wp_register_style(
            'calx-bootstrap-admin',
            $this->url.'assets/css/bootstrap.css',
            array(),
            '3.0.0',
            false
        );

        wp_enqueue_style('calx-jqueryui-admin');
        wp_enqueue_style('calx-bootstrap-admin');
        wp_enqueue_style('calx-style-admin');
    }

    /** set base plugin path */
    public function setPath($path){
        $this->path = $path;
    }

    /** set base pugin url */
    public function setUrl($url){
        $this->url = $url;
    }

    /** load plugin view */
    public function loadView($file, $data = array(), $return = false){
        ob_start();
            extract($data);
            include_once $this->path.'views/'.$file.'.php';
            $html = ob_get_clean();

        if($return){
            return $html;
        }else{
            echo $html;
        }
    }

    /** render form to the page and process form from the page */
    public function render($file, $data = array()){
        return $this->loadView($file, $data, true);
    }

    /** display view */
    public function display(){
        return $this->loadView($file, $data, false);
    }

    /** loading database model */
    public function loadModel($model){
        $mod = ucfirst($model);
        include_once $this->path.'views/'.$mod.'.php';
        $this->$model = new $mod;
    }

    /** register menu to wp dashboard */
    function addMenu(){
        add_menu_page(
            'Calx Builder',
            'Calx Form Builder',
            'manage_options',
            'calx-builder',
            array($this, 'formBuilder')
        );

        /** add_submenu_page( $parent_slug, $page_title, $menu_title, $capability, $menu_slug, $function); */
        add_submenu_page(
            'calx-builder',
            'Calx form list',
            'Form List',
            'manage_options',
            'calx-builder-list',
            array($this, 'formList')
        );

        add_submenu_page(
            'calx-builder',
            'Calx settings',
            'Settings',
            'manage_options',
            'calx-builder-settings',
            array($this, 'formSettings')
        );
    }

    /** the main plugin page */
    public function formBuilder(){

        if ( !current_user_can( 'manage_options' ) )  {
            wp_die( __( 'You do not have sufficient permissions to access this page.' ) );
        }

        wp_enqueue_script('calx-jquery-calx');
        wp_enqueue_script('calx-jquery-ui');
        wp_enqueue_script('calx-bootstrap');
        wp_enqueue_script('calx-builder');
        $this->loadView(
            'home',
            array(
                'url' => $this->url,
                'form_list' => $this->loadView('form_list',array(), true),
                'form_builder' => $this->loadView('form_builder',array(), true),
                'notifications' => $this->notifications
            )
        );
    }

    public function formList(){
        echo 'test';
    }

    public function formSettings(){
        echo 'settings';
    }

    /** load admin notification */
    public function notify($message, $type = 'info'){
        $this->notifications[] = $this->loadView(
            'notification', array(
                'message' => $message,
                'type'  => $type
            ),
            true
        );
    }
}