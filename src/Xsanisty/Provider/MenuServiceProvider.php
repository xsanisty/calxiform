<?php

namespace Xsanisty\Provider;

use Pimple\ServiceProviderInterface;
use Pimple\Container;
use Xsanisty\Menu\MenuManager;

class MenuServiceProvider implements ServiceProviderInterface{
    public function register(Container $c){
        $c['menu'] = function($c){
            return new MenuManager($c);
        };
    }
}