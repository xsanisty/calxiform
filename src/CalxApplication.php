<?php

class CalxApplication extends Xsanisty\Application{

    public function setup(){
        $this->registerServiceProviders();
        $this->registerControllers();

        $this->registerMenu();
        //$this->registerStyle();
        $this->registerScript();


    }

    protected function registerServiceProviders(){
        $this->register(new Xsanisty\Provider\AssetServiceProvider);
        $this->register(new Xsanisty\Provider\MenuServiceProvider);
        $this->register(new Xsanisty\Provider\DatabaseServiceProvider);
        $this->register(new Xsanisty\Provider\ShortcodeServiceProvider);
        $this->register(new Xsanisty\Provider\ViewServiceProvider);
    }

    protected function registerControllers(){
        $this['CalxController'] =  new CalxController($this);
    }

    protected function registerMenu(){
        $this['menu']->createMenu('calx-root', 'CalxController:index', array(
            'label' => 'Calx Form',
            'title' => 'Show available form'
        ));

        $this['menu']->createMenu('othermenu', 'CalxController:index', array(
            'label' => 'Just another menu',
            'title' => 'Other Menu'
        ));

        $this['menu']->createSubMenu('calx-root', 'calx-builder', 'CalxController:builder', array(
            'label' => 'Create New Form',
            'title' => 'Create new calx calculation form'
        ));

        $this['menu']->createSubMenu('calx-root', 'calx-settings', 'CalxController:settings', array(
            'label' => 'Calx Settings',
            'title' => 'Calx Settings'
        ));
    }

    public function registerStyle(){
        $this['asset']->register('calx-style-admin', 'css/calx_style.css');
        $this['asset']->register('calx-jqueryui-admin', 'css/jquery-ui-1.10.3.custom.min.css');
        $this['asset']->register('calx-bootstrap-admin', 'css/bootstrap.css');

        wp_enqueue_style('calx-jqueryui-admin');
        wp_enqueue_style('calx-bootstrap-admin');
        wp_enqueue_style('calx-style-admin');
    }

    protected function registerScript(){
        $this['asset']->register('calx-jquery-calx', 'js/jquery-calx-2.0.6.min.js');
        $this['asset']->register('calx-bootstrap', 'js/bootstrap.min.js');
        $this['asset']->register('calx-jquery-ui', 'js/jquery-ui-1.10.3.custom.min.js');
        $this['asset']->register('calx-builder', 'js/builder.js');
    }

    public function run(){
        add_action( 'admin_enqueue_scripts', array($this, 'registerStyle') );

        $this['menu']->render();
    }
}