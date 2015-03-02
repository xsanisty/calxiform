<?php

namespace Xsanisty\Provider;

use Pimple\ServiceProviderInterface;
use Pimple\Container;
use Xsanisty\Asset\AssetManager;

class AssetServiceProvider implements ServiceProviderInterface{
    public function register(Container $c){
        $c['asset'] = function() use ($c){
            return new AssetManager($c);
        };
    }
}