<?php

namespace Xsanisty\Asset;

use Pimple\Container;

/**
 * Simple asset manager for queueing and rendering asset
 */
class AssetManager{

    protected $path;
    protected $js;
    protected $css;

    public function __construct(Container $container){
        $this->path = $container['path.asset'];
        $this->container = $container;
    }

    /**
     * Register asset into wordpress asset registry
     * @param  string $assetId      [description]
     * @param  string $assetPath    [description]
     * @param  array  $dependencies [description]
     * @param  string $version      [description]
     * @param  string $media        [description]
     */
    public function register($assetId, $assetPath, array $dependencies = array(), $version = '', $media = ''){

        if(substr($assetPath, -3, 3) == '.js'){
            $type = 'js';
        }else if(substr($assetPath, -4, 4) == '.css'){
            $type = 'css';
        }else{
            return false;
        }

        if($type == 'js'){
            $this->js[] = $assetId;

            wp_register_script(
                $assetId,
                $this->path. '/' .$assetPath,
                $dependencies,
                $version,
                (bool) $media
            );
        }else{
            $this->css[] = $assetId;

            wp_register_style(
                $assetId,
                $this->path. '/' .$assetPath,
                $dependencies,
                $version,
                ($media) ? $media : 'all'
            );
        }

    }

    /**
     * [renderScript description]
     * @param  array  $scripts [description]
     * @return [type]          [description]
     */
    public function renderScript(array $scripts = array()){
        $scripts = ($scripts) ? $scripts : $this->js;
        foreach ($scripts as $script) {
            wp_enqueue_script($script);
        }
    }

    public function renderStyle($styles = array()){
        $styles = ($styles) ? $styles : $this->css;
        foreach ($styles as $style) {
            wp_enqueue_style($style);
        }

    }

}