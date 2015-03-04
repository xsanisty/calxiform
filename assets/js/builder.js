jQuery(document).ready(function($){
    var $selectedElement = null;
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
                        $colItem.attr('style', 'min-height: 32px').html('');
                    }

                    if($itemTag == 'label'){
                        $colItem.css({
                            'paddingTop' : '6px',
                            'paddingBottom' : '6px'
                        });
                    }

                    $colItem.resizable({
                        handles: " e",
                        stop: function(){
                            var $el = $(this);
                            var $container = $el.parent();
                            var $grid = $container.width()/12;

                            var $gridClass = Math.round($el.width()/$grid);
                            $gridClass = ($gridClass > 12) ? 12 : $gridClass;

                            $el.attr("class", function(i,c){return c.replace(/\bcol-lg-\S+/g, '');}).addClass("col-lg-"+$gridClass).attr('style', '');
                            if($itemTag == 'label'){
                                $el.css({
                                    'paddingTop' : '6px',
                                    'paddingBottom' : '6px'
                                });
                            }
                        }
                    });

                    if($colItem.hasClass('row-item')){
                        $colItem.droppable({
                            hoverClass : 'hovered',
                            accept : '.form-container, .form-hidden-element', //, .div-container
                            greedy : true,
                            drop : formDropHandler
                        }).sortable();
                    }

                    $rowContainer.children('.clear').remove();
                    $rowContainer.append($colItem).append('<div class="clear" style="padding:0"></div>');
                }
            }).sortable({
                items : '.form-item',
                cancel : '.clear',
                connectWith: '.form-group-container',
                stop : function(ev, ui){
                    var $container = ui.item.parent();
                    $container.children('.clear').remove();
                    $container.append('<div class="clear" style="padding:0"></div>');
                }
            });

            $item.html('').addClass('form-group-container').removeAttr('style');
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

                            var $gridClass = Math.round($el.width()/$grid);
                            $gridClass = ($gridClass > 12) ? 12 : $gridClass;

                            $el.attr("class", function(i,c){
                                return c.replace(/\bcol-lg-\S+/g, '');
                            })
                            .addClass("col-lg-"+$gridClass)
                            .attr('style', '');
                        }
                    });

                    $colItem.droppable({
                        hoverClass : 'hovered',
                        accept : '.form-container, .form-hidden-element', //, .div-container
                        greedy : true,
                        drop : formDropHandler
                    });

                    $rowContainer.children('.clear').remove();
                    $rowContainer.append($colItem).append('<div class="clear" style="padding:0"></div>');

                }
            }).sortable({
                items : '.row-item',
                cancel : '.clear',
                connectWith: '.form-row-container',
                stop : function(ev, ui){
                    var $container = ui.item.parent();
                    $container.children('.clear').remove();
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
    })
    .sortable();

    $('#calx-form-container').click(function(e){
        $selectedElement = null;
        $('#element-properties').addClass('hidden');
        $(this).find('.calx-highlight').removeClass('calx-highlight');
    });

    var $currentContainer;

    $('#calx-form-container .calx-formgroup-container').on('click', '.form-item, .row-item', function(e){
        e.preventDefault();
        var $elem = $(this);
        var $tag = $elem.prop('tagName').toLowerCase();

        $selectedElement = $elem;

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

        console.log($currentContainer);

        return false;

    }).on('mouseenter', 'input, select, label, textarea, button, [class*=col-lg]', function(e){
        var $elem = $(this);
        var $tag  = $elem.prop('tagName').toLowerCase();

        $('#calx-form-container .calx-item-hovered').removeClass("calx-item-hovered");
        if(($tag == 'label' && $elem.hasClass("control-label")) || ($elem.attr('class') && $elem.attr('class').indexOf('col-lg-'))){
            $elem.addClass("calx-item-hovered");
        }else if($tag == 'label'){
            $elem.parent().parent().addClass("calx-item-hovered");
        }else{
            $elem.parent().addClass("calx-item-hovered");
        }
    }).on('mouseleave', 'input, select, label, textarea, button, [class*=col-lg]', function(e){
        var $elem = $(this);
        var $tag = $elem.prop('tagName').toLowerCase();

        if(($tag == 'label' && $elem.hasClass("control-label")) || ($elem.attr('class') && $elem.attr('class').indexOf('col-lg-'))){
            $elem.removeClass("calx-item-hovered");
        }else if($tag == 'label'){
            $elem.parent().parent().removeClass("calx-item-hovered");
        }else{
            $elem.parent().removeClass("calx-item-hovered");
        }
    });

    /** button remove element */
    $('#btn-remove-element').click(function(){
        if($selectedElement == null){
            alert('No element selected!');
        }else{
            if(confirm('Are you sure to remove this element?')){
                $selectedElement.remove();
            }
        }
    });

    $('#btn-preview-form').click(function(){
        var $html           = $($('#calx-form-container').html());
        var $removedClass   = [
            'ui-resizable',
            'row-item',
            'form-item',
            'ui-sortable',
            'ui-droppable',
            'type-formgroup',
            'type-hiddenfield',
            'type-row',
            'form-group-container',
            'form-row-container'
        ];

        /** cleanup the html */
        $html.removeAttr('class').removeAttr('style');
        $html.find('.ui-resizable-e').remove();
        $html.find('[style]').removeAttr('style');

        $html.find('[data-type="hidden"]').each(function(){
            var $input  = $(this);
            var $parent = $input.parent();

            $input.attr('type', 'hidden').removeAttr('data-type');
            $parent.after($input);
            $parent.remove();
        });

        for(var a in $removedClass){
            $html.find('.'+$removedClass[a]).removeClass($removedClass[a]);
        }

        $html.css({
            'paddingTop' : '20px',
            'paddingBottom' : '10px'
        });

        $('#form-preview').html($html);
        $('#form-preview').calx('refresh');
    });

    $('#form-preview').calx();

    $('.calx-sidebar-item').draggable({
        helper : 'clone',
        revert : 'invalid'
    });

    $('html').keyup(function(e){
        if(e.keyCode == 46){
            $('#btn-remove-element').click();
        }
    })
});