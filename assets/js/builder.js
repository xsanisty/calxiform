jQuery(document).ready(function($){
    function formDropHandler(event, elem){

        /** grab and cache the element  */
        var $container = $(this);
        var $item = $(elem.helper).find('.form-item');


        /** if element is kind of form-group container, set new row as droppable and accept form element */
        if(elem.helper.hasClass('form-container')){
            $item.droppable({
                hoverClass : 'hovered',
                accept : '.form-element',
                drop: function(event, item){
                    var $rowContainer = $(this);
                    var $colItem = $(item.helper).find('.form-item');

                    if($colItem.length == 0){
                        return false;
                    }

                    var $itemTag = $colItem.prop('tagName').toLowerCase();

                    $colItem.addClass("col-lg-4"); //.removeClass('form-item');

                    if($colItem.hasClass('row-item')){
                        $colItem.attr('style', 'min-height: 30px').html('');
                    }

                    if($itemTag == 'label'){
                        $colItem.css('paddingBottom', '6px');
                        $colItem.css('paddingTop', '6px');
                    }

                    $colItem.resizable({
                        handles: " e",
                        stop: function(){
                            var $el = $(this);
                            var $container = $el.parent();
                            var $grid = $container.width()/12;

                            var $gridClass = Math.ceil($el.width()/$grid);
                            $gridClass = ($gridClass > 12) ? 12 : $gridClass;

                            $el.attr("class", function(i,c){return c.replace(/\bcol-lg-\S+/g, '');}).addClass("col-lg-"+$gridClass).attr('style', '');
                            if($itemTag == 'label'){
                                $el.css('paddingTop', '6px');
                                $el.css('paddingBottom', '6px');
                            }
                        }
                    });

                    if($colItem.hasClass('row-item')){
                        $colItem.droppable({
                        hoverClass : 'hovered',
                        accept : '.form-container, .form-hidden-element',
                        greedy : true,
                        drop : formDropHandler
                    });
                    }

                    $rowContainer.find('.clear').remove();
                    $rowContainer.append($colItem).append('<div class="clear" style="padding:0"></div>');
                }
            }).sortable({
                items : '.form-item',
                cancel : '.clear',
                connectWith: '.form-group-container',
                stop : function(ev, ui){
                    var $container = ui.item.parent();
                    $container.find('.clear').remove();
                    $container.append('<div class="clear" style="padding:0"></div>');
                }
            });

            $item.html('').addClass('form-group-container');
            $container.append($item);


        /** if element is kind of div.row container, set as droppable and accept div.col-* */
        }else if(elem.helper.hasClass('div-container')){
            $item.droppable({
                hoverClass : 'hovered',
                accept : '.div-column',
                drop: function(event, item){
                    var $rowContainer = $(this);
                    var $colItem = $(item.helper).find('.row-item');

                    if($colItem.length == 0){
                        return false;
                    }

                    $colItem.addClass("col-lg-4").attr('style', '').html('');
                    $colItem.resizable({
                        handles: " e",
                        stop: function(){
                            var $el = $(this);
                            var $container = $el.parent();
                            var $grid = $container.width()/12;

                            var $gridClass = Math.ceil($el.width()/$grid);
                            $gridClass = ($gridClass > 12) ? 12 : $gridClass;

                            $el.attr("class", function(i,c){return c.replace(/\bcol-lg-\S+/g, '');}).addClass("col-lg-"+$gridClass).attr('style', '');
                        }
                    });

                    $colItem.droppable({
                        hoverClass : 'hovered',
                        accept : '.form-container, .form-hidden-element',
                        greedy : true,
                        drop : formDropHandler
                    });

                    $rowContainer.find('.clear').remove();
                    $rowContainer.append($colItem).append('<div class="clear" style="padding:0"></div>');

                }
            }).sortable({
                items : '.row-item',
                cancel : '.clear',
                connectWith: '.form-row-container',
                stop : function(ev, ui){
                    var $container = ui.item.parent();
                    $container.find('.clear').remove();
                    $container.append('<div class="clear" style="padding:0"></div>');
                }
            });

            $item.html('').addClass('form-row-container').attr('style', '');
            $container.append($item);

        /** else, this mean the element is hidden form field */
        }else{
            $container.prepend($item);
        }

        $('#calx-form-container').find('.hovered').removeClass('hovered');
    }

    $('#calx-form-container .calx-formgroup-container').droppable({
        hoverClass : 'hovered',
        accept : '.form-container, .form-hidden-element, .div-container',
        drop : formDropHandler
    }).sortable();

    var $currentContainer;

    $('#calx-form-container .calx-formgroup-container').on('click', '.form-item, .row-item', function(e){
        e.preventDefault();
        var $elem = $(this);
        var $tag = $elem.prop('tagName').toLowerCase();

        $('#calx-form-container .calx-highlight').removeClass("calx-highlight");
        /** if it purely label */
        if($tag == 'label' && $elem.hasClass("control-label")){
            $currentContainer = $elem;
        /** if it label with checkbox/radio */
        }else if($tag == 'label' ){
            $currentContainer = $elem.parent().parent();
        /** if it form container or row container */
        }else if($elem.hasClass('form-group') || $elem.hasClass('row-fluid') || $elem.attr('class').indexOf('col-lg-')){
            $currentContainer = $elem;
        /** if it form element */
        }else{
            $currentContainer = $elem.parent();
        }

        $currentContainer.addClass("calx-highlight").removeClass("calx-item-hovered");

        return false;

    }).on('mouseenter', 'input, select, label, textarea, button', function(e){
        var $elem = $(this);
        var $tag = $elem.prop('tagName').toLowerCase();

        $('#calx-form-container .calx-item-hovered').removeClass("calx-item-hovered");
        if($tag == 'label' && $elem.hasClass("control-label")){
            $elem.addClass("calx-item-hovered");
        }else if($tag == 'label'){
            $elem.parent().parent().addClass("calx-item-hovered");
        }else{
            $elem.parent().addClass("calx-item-hovered");
        }
    }).on('mouseout', 'input, select, label, textarea, button', function(e){
        var $elem = $(this);
        var $tag = $elem.prop('tagName').toLowerCase();

        if($tag == 'label' && $elem.hasClass("control-label")){
            $elem.removeClass("calx-item-hovered");
        }else if($tag == 'label'){
            $elem.parent().parent().removeClass("calx-item-hovered");
        }else{
            $elem.parent().removeClass("calx-item-hovered");
        }
    });

    $('.calx-sidebar-item').draggable({
        helper : 'clone',
        revert : 'invalid'
    });
});