<?php

namespace Xsanisty\View;

class ViewRenderer{

    protected $path;

    public function __construct($templatePath){
        $this->path = $templatePath;
    }

    public function render($template, array $data = array()){
        ob_start();
            extract($data);
            require_once $this->path.'/'.$template.'.php';
        $html = ob_get_clean();

        return $html;
    }

    public function display($template, array $data = array()){
        ob_start();
            extract($data);
            require_once $this->path.'/'.$template.'.php';
        $html = ob_get_clean();

        echo $html;
    }
}