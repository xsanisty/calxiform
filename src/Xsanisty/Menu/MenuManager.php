<?php

namespace Xsanisty\Menu;

use Pimple\Container;

class MenuManager{

    protected $container;
    protected $menu = [];

    public function __construct(Container $c){
        $this->container = $c;
    }

    /**
     * Register menu to the admin sidebar
     * @param  [type] $name    [description]
     * @param  [type] $handler [description]
     * @param  array  $option  [description]
     */
    public function createMenu($menuId, $handler, array $option = array()){

        $actionHandler  = explode(':', $handler);
        $controller     = $this->container[$actionHandler[0]];
        $method         = $actionHandler[1];
        $label          = isset($option['label']) ? $option['label'] : '';
        $title          = isset($option['title']) ? $option['title'] : '';
        $this->menu[]   = $menuId;

        $this->container['menu.'.$menuId] = $this->container->protect(
            function() use ($controller, $method, $menuId, $label, $title ){
                add_menu_page(
                    $title,
                    $label,
                    'manage_options',
                    $menuId,
                    array($controller, $method)
                );
            }
        );
    }

    /**
     * [createSubMenu description]
     * @param  [type] $parent  [description]
     * @param  [type] $menuId    [description]
     * @param  [type] $handler [description]
     * @param  array  $option  [description]
     */
    public function createSubMenu($parentId, $menuId, $handler, array $option = array()){

        $actionHandler  = explode(':', $handler);
        $controller     = $this->container[$actionHandler[0]];
        $method         = $actionHandler[1];
        $label          = isset($option['label']) ? $option['label'] : '';
        $title          = isset($option['title']) ? $option['title'] : '';
        $this->menu[]   = $menuId;

        $this->container['menu.'.$menuId] = $this->container->protect(
            function() use ($controller, $method, $parentId, $menuId, $label, $title ){
                add_submenu_page(
                    $parentId,
                    $title,
                    $label,
                    'manage_options',
                    $menuId,
                    array($controller, $method)
                );
            }
        );
    }

    public function render(){
        $container = $this->container;
        $listMenu  = $this->menu;

        add_action('admin_menu', function() use ($container, $listMenu){
            foreach ($listMenu as $menuId) {
                $callback = $container->raw('menu.'.$menuId);

                $callback();
            }

        });
    }
}