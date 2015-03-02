<?php

namespace Xsanisty\Provider;

use Pimple\ServiceProviderInterface;
use Pimple\Container;
use Xsanisty\View\ViewRenderer;

class ViewServiceProvider implements ServiceProviderInterface{
    public function register(Container $c){
        $c['view'] = function($c){
            return new ViewRenderer($c['path.view']);
        };
    }
}