<?php

class CalxAjax{
    private $db;

    public function setDatabase($db){
        $this->db = $db;
    }

    public function saveForm(){
        $this->renderJson(array(
            'response' => true,
            'message' => 'some message'
        ));
    }

    public function renderJson($data){
        header('Content-Type: application/json');
        echo json_encode($data);
        die();
    }
}