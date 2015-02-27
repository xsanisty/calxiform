jQuery(document).ready(function($){
    $('#calx-form-container .calx-formgroup-container').droppable({
        hoverClass : 'hovered',
        accept : '.form-container, .form-hidden-element',
        drop : function(event, elem){

            /** grab and cache the element  */
            var $container = $(this);
            var $item = $(elem.helper).find('.form-item');


            /** set new row as droppable */
            if(!elem.helper.hasClass('form-hidden-element')){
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
                        $colItem.resizable({
                            handles: " e",
                            stop: function(){
                                var $el = $(this);
                                var $container = $el.parent();
                                var $grid = $container.width()/12;

                                var $gridClass = Math.ceil($el.width()/$grid);
                                $gridClass = ($gridClass > 12) ? 12 : $gridClass;

                                $el.attr("class", function(i,c){return c.replace(/\bcol-lg-\S+/g, '');}).addClass("col-lg-"+$gridClass).attr('style', '');
                                if($el.prop('tagName').toLowerCase() == 'label'){
                                    $el.css('paddingTop', '9px');
                                    $el.css('paddingBottom', '9px');
                                }
                            }
                        });

                        if($itemTag == 'label'){
                            $colItem.css('paddingBottom', '9px');
                            $colItem.css('paddingTop', '9px');
                        }

                        $rowContainer.find('.clear').remove();
                        $rowContainer.append($colItem).append('<div class="clear" style="padding:0"></div>');
                    }
                }).sortable({
                    items : '.form-item',
                    cancel : '.clear',
                    connectWith: '.form-row-container',
                    stop : function(ev, ui){
                        var $container = ui.item.parent();
                        $container.find('.clear').remove();
                        $container.append('<div class="clear" style="padding:0"></div>');
                    }
                });

                $item.html('').addClass('form-row-container');
                $container.append($item);
            }else{
                $container.prepend($item);
            }
        }
    }).sortable();

    var $currentContainer;

    $('#calx-form-container form').on('click', 'input, select, label, textarea, button', function(e){
        e.preventDefault();
        var $elem = $(this);
        var $tag = $elem.prop('tagName').toLowerCase();

        $('#calx-form-container .calx-highlight').removeClass("calx-highlight");
        if($tag == 'label' && $elem.hasClass("control-label")){
            $currentContainer = $elem;
        }else if($tag == 'label'){
            $currentContainer = $elem.parent().parent();
        }else{
            $currentContainer = $elem.parent();
        }

        $currentContainer.addClass("calx-highlight").removeClass("calx-item-hovered");

        console.log($elem);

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