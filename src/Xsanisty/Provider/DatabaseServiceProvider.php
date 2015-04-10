<?php

namespace Xsanisty\Provider;

use Pimple\ServiceProviderInterface;
use Pimple\Container;

class DatabaseServiceProvider implements ServiceProviderInterface{
    public function register(Container $c){
        $c['db'] = function(){
            return $GLOBALS['wpdb'];
        };
    }
}