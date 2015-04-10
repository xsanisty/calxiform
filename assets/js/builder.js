jQuery(document).ready(function($){
    var $selectedElement = null;
    var $formContainer = $('#calx-form-container');
    var $properties = {};
    var $propertyField = {
        addr    : $('#cell-property-addr'),
        id      : $('#cell-property-id'),
        name    : $('#cell-property-name'),
        label   : $('#cell-property-label'),
        grid    : $('#cell-property-grid'),
        offset  : $('#cell-property-offset'),
        formula : $('#cell-property-formula'),
        format  : $('#cell-property-format'),
        value   : $('#cell-property-value'),
        class   : $('#cell-property-class'),
        buttonType      : $('#cell-property-button-type'),
        uncheckedValue  : $('#cell-property-unchecked-value')
    };

    function formElementResizeHandler(){
        var $el = $(this);
        var $container = $el.parent();
        var $grid = $container.width()/12;
        var $itemTag = $el.prop('tagName').toLowerCase();

        var $gridClass = Math.round($el.width()/$grid);
        $gridClass = ($gridClass > 12) ? 12 : $gridClass;

        $el.attr("class", function(i,c){return c.replace(/\bcol-lg-\d+/g, '');}).addClass("col-lg-"+$gridClass).attr('style', '');
        if($itemTag == 'label'){
            $el.css({
                'paddingTop' : '6px',
                'paddingBottom' : '6px'
            });
        }
    }

    function formElementDropHandler(event, item){
        var $rowContainer = $(this);
        var $colItem = $(item.helper).find('.form-item');

        $colItem.removeClass('pseudo-container');

        if($colItem.length == 0){
            return false;
        }

        var $itemTag = $colItem.prop('tagName').toLowerCase();

        $colItem.addClass("col-lg-4").find('input, select').attr('value', ''); //.removeClass('form-item');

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
            stop: formElementResizeHandler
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

    function rowElementResizeHandler(){
        var $el = $(this);
        var $container = $el.parent();
        var $grid = $container.width()/12;

        var $gridClass = Math.round($el.width()/$grid);
        $gridClass = ($gridClass > 12) ? 12 : $gridClass;

        $el.attr("class", function(i,c){
            return c.replace(/\bcol-lg-\d+/g, '');
        })
        .addClass("col-lg-"+$gridClass)
        .attr('style', '');
    }

    function rowElementDropHandler(event, item){
        var $rowContainer = $(this);
        var $colItem = $(item.helper).find('.row-item');
        $colItem.removeClass('pseudo-container');

        if($colItem.length == 0){
            return false;
        }

        $colItem.addClass("col-lg-4").attr('style', '').html('');
        $colItem.resizable({
            handles: " e",
            stop: rowElementResizeHandler
        });

        $colItem.droppable({
            hoverClass : 'hovered',
            accept : '.form-container, .form-hidden-element, .table-container', //, .div-container
            greedy : true,
            drop : formDropHandler
        });

        $colItem.sortable({
            'connectWith' : '.row-item, .calx-formgroup-container'
        });

        $rowContainer.children('.clear').remove();
        $rowContainer.append($colItem).append('<div class="clear" style="padding:0"></div>');

    }

    function formDropHandler(event, elem){

        /** grab and cache the element  */
        var $container = $(this);
        var $item = $(elem.helper).find('.form-item');
        $item.removeClass('pseudo-container');

        $container.append(elem.helper);


        /** if element is kind of form-group container, set new row as droppable and accept form element */
        if(elem.helper.hasClass('form-container')){
            $item.droppable({
                hoverClass : 'hovered',
                accept : '.form-element',
                drop: formElementDropHandler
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

            $item.html('').addClass('form-group-container');


        /** if element is kind of div.row container, set as droppable and accept div.col-* */
        }else if(elem.helper.hasClass('div-container')){
            $item.droppable({
                hoverClass : 'hovered',
                accept : '.div-column',
                drop: rowElementDropHandler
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

            $item.html('').addClass('form-row-container');

        }else if(elem.helper.hasClass('table-container')){
            $item = $(elem.helper).find('table');
            $item.removeClass('hidden').css('height', '30px');

            $item.droppable({
                hoverClass : 'hovered',
                accept : '.table-element, .table-row-element',
                drop : tableDropHandler
            })

        /** else, this mean the element is hidden form field */
        }

        $container.append($item);
        $formContainer.find('.hovered').removeClass('hovered');
    }

    function tbodyDropHandler(event, elem){

    }

    function trDropHandler(event, elem){
        var $tr         = $(this);
        var $itemType   = $(elem.helper).find('.table-item').attr('data-type');
        var $td         = $('<'+$itemType+' class="table-cell-item" data-type="'+$itemType+'">&nbsp;</'+$itemType+'>');

        $tr.append($td);
    }

    function tableDropHandler(event, elem){
        var $itemType   = $(elem.helper).find('.table-item').attr('data-type');
        var $table      = $(this);

        if($itemType !== 'tr' && $table.find($itemType).length > 0){
            alert('There should be one element with type of '+$itemType+' in the table');
            return false;
        }


        var $element = $(
            ($itemType !== 'tr' ? '<'+$itemType+'>' : '')+
            '<tr><td class="table-cell-item" data-type="td">&nbsp;</td></tr>'+
            ($itemType !== 'tr' ? '<'+$itemType+'>' : '')
        );

        switch($itemType){

            case 'thead':
                $element.droppable({
                    hoverClass: 'hovered',
                    accept : '.table-row-element',
                    drop : tbodyDropHandler
                });
                $table.prepend($element);
                break;

            case 'tbody':
                $element.droppable({
                    hoverClass: 'hovered',
                    accept : '.table-row-element',
                    drop : tbodyDropHandler
                });
                $table.append($element);
                break;

            case 'tfoot':
                $element.droppable({
                    hoverClass: 'hovered',
                    accept : '.table-row-element',
                    drop : tbodyDropHandler
                });
                var $thead = $table.find('thead');

                if($thead.length > 0){
                    $thead.after($element);
                }else{
                    $table.prepend($element);
                }
                break;

            case 'tr':
                var $existingTr = $table.find('tr:first');

                if($existingTr.length !== 0){
                    var $cellCount = $existingTr.find('td, th').length;
                    var $cell = '';

                    for(var i = 0; i < $cellCount; i++){
                        $cell += '<td class="table-cell-item" data-type="td">&nbsp;</td>';
                    }


                    $element.html($cell);
                }

                $table.append($element);
                break;
        }

        var $row = ($itemType == 'tr') ? $($element): $element.find('tr');


        $row.droppable({
            hoverClass : 'hovered',
            accept : '.table-cell-element',
            drop : trDropHandler
        })

    }

    $formContainer.find('.calx-formgroup-container').droppable({
        hoverClass : 'hovered',
        accept : '.form-container, .form-hidden-element, .div-container, .table-container',
        drop : formDropHandler
    })
    .sortable({
        'connectWith' : '.row-item'
    });

    /** revive the builder interface */
    $formContainer.find('.ui-resizable-handle').remove();

    $formContainer.find('.form-group-container').droppable({
        hoverClass : 'hovered',
        accept : '.form-element',
        drop: formElementDropHandler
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

    $formContainer.find('.form-group-container > .ui-resizable').resizable({
        handles: " e",
        stop: formElementResizeHandler

    });

    $formContainer.find('.form-row-container').droppable({
        hoverClass : 'hovered',
        accept : '.div-column',
        drop: rowElementDropHandler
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

    $formContainer.find('.form-row-container > .ui-resizable').resizable({
        handles: " e",
        stop: rowElementResizeHandler

    });

    /** reset the selected element if clicked outside the form container */
    $formContainer.click(function(e){
        $selectedElement = null;
        $('#element-properties').addClass('hidden');
        $(this).find('.calx-highlight').removeClass('calx-highlight');
    });

    /** apply the property field into the selected cell */
    $('#cell-property-apply').click(function(){
        if($propertyField.addr.val()){
            $properties.cell.attr('data-cell', $propertyField.addr.val());
        }else{
            $properties.cell.removeAttr('data-cell');
        }

        if($propertyField.format.val()){
            $properties.cell.attr('data-format', $propertyField.format.val());
        }else{
            $properties.cell.removeAttr('data-format');
        }

        if($propertyField.formula.val()){
            $properties.cell.attr('data-formula', $propertyField.formula.val());
        }else{
            $properties.cell.removeAttr('data-formula');
        }

        if($propertyField.id.val()){
            $properties.cell.attr('id', $propertyField.id.val());
        }else{
            $properties.cell.removeAttr('id');
        }

        $properties.container.attr("class", function(i,c){return c.replace(/\bcol-lg-\S+/g, '');}).addClass($propertyField.grid.val());
        $properties.container.attr("class", function(i,c){return c.replace(/\bcol-lg-offset\S+/g, '');}).addClass($propertyField.offset.val());
        $properties.cell.attr('name', $propertyField.name.val());

        if($properties.type == 'button'){

            $properties.cell.removeClass('btn-default btn-primary btn-info btn-danger btn-warning btn-success');
            $properties.cell.addClass($propertyField.buttonType.val());
        }

        if($properties.type == 'select'){
            var $optionList = '';
            $('#options-list').find('tr').each(function(){
                var $optionValue = $(this).find('input:first').val();
                var $optionLabel = $(this).find('input:last').val();

                $optionList += '<option value="'+$optionValue+'">'+$optionLabel+'</option>';
            });

            $properties.cell.html($optionList);
        }

        if($properties.type == 'label'){
            $properties.container.contents().first().replaceWith($propertyField.label.val());
        }

        if($properties.type == 'checkbox'){
            var $textNode = $properties.cell.parent().contents().last();

            if($textNode[0].nodeType == 3){
                $textNode.replaceWith($propertyField.label.val());
            }else{
                $textNode.after($propertyField.label.val());
            }
            $properties.cell.attr('data-unchecked', $propertyField.uncheckedValue.val());
        }

        if(['checkbox', 'input', 'hidden'].indexOf($properties.type) > -1){
            $properties.cell.attr('value', $propertyField.value.val());
        }

        if($properties.type == 'td' || $properties.type == 'th'){
            $properties.cell.html($propertyField.value.val());
        }
    });

    $('#cell-property-cancel').click(function(){
        $selectedElement = null;
        $('#calx-form-container .calx-highlight').removeClass('calx-highlight');
        $('#element-properties').addClass('hidden');
    });

    /** handle click event on the form element */
    $('#calx-form-container .calx-formgroup-container').on('click', '.form-item, .row-item, .table-item, .table-cell-item', function(e){
        e.preventDefault();
        var $elem       = $(this);
        var $tag        = $elem.prop('tagName').toLowerCase();
        var $elemType   = $elem.attr('data-type');

        $selectedElement = $elem;

        $('#calx-form-container .calx-highlight').removeClass("calx-highlight");

        $elem.addClass("calx-highlight").removeClass("calx-item-hovered");

        if($elemType){
            $('#cell-property-list tr, .select-property').addClass('hidden');
            $('#element-properties, #cell-property-list .common-property, #cell-property-list .'+$elemType+'-property').removeClass('hidden');
            $('a[href="#cell-property"]').click();

            $properties.type        = $elemType;
            $properties.cell        = $elem.find('input, select, textarea, button');
            $properties.container   = $elem;

            switch($elemType){
                case "input":
                    break;

                case "hidden":

                    break;

                case "button":
                    break;

                case "checkbox":
                    $propertyField.label.val($properties.cell.parent().text().trim());
                    $propertyField.uncheckedValue.val($properties.cell.attr('data-unchecked'));

                    break;

                case "select":
                    $('#element-properties').find('.select-property').removeClass('hidden');

                    var $selectOptions = '';
                    $properties.cell.find('option').each(function(){
                        var $option =  $(this);
                        $selectOptions +=  '<tr>'+
                            '<td><input type="text" value="'+$option.attr('value')+'"></td>'+
                            '<td><input type="text" value="'+$option.text().trim()+'"></td>'+
                            '<td><button class="btn btn-xs btn-danger btn-remove-option">x</button></td>'+
                        '</tr>';
                    });

                    $('#options-list').html($selectOptions);
                    break;

                case "label":
                case "th":
                case "td":
                    $properties.cell = $elem;
                    $propertyField.label.val($properties.cell.text());

                    break;

                case "column":
                    if($elem.children().not('.ui-resizable-handle').length > 0){
                        $('#element-properties').addClass('hidden');
                    }else{
                        $properties.cell = $elem;
                    }
                    break;
            }

            var $column = $properties.container.attr('class').match(/\bcol-lg-\S+/g);
            var $offset = $properties.container.attr('class').match(/\bcol-lg-offset-\S+/g)

            $propertyField.addr.val($properties.cell.attr('data-cell')).focus();
            $propertyField.id.val($properties.cell.attr('id'));
            $propertyField.name.val($properties.cell.attr('name'));
            $propertyField.grid.val(($column) ? $column[0] : '');
            $propertyField.offset.val(($offset) ? $offset[0] : '');
            $propertyField.formula.val($properties.cell.attr('data-formula'));
            $propertyField.format.val($properties.cell.attr('data-format'));
            $propertyField.value.val($elemType == 'label' || $elemType == 'td' || $elemType == 'th' ? $properties.cell.text() : $properties.cell.val());

        }else{
            $('#element-properties').addClass('hidden');
        }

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

    /** add option row */
    $('#add-option').click(function(){
        $('#options-list').append(
            '<tr>'+
                '<td><input type="text"></td>'+
                '<td><input type="text"></td>'+
                '<td><button class="btn btn-xs btn-danger btn-remove-option">x</button></td>'+
            '</tr>'
        );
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

    function createFormPreview(){

        var $html           = $($formContainer.html());
        var $removedClass   = [
            'ui-resizable',
            'row-item',
            'form-item',
            'ui-sortable',
            'ui-droppable',
            'type-formgroup',
            'type-hiddenfield',
            'type-row',
            'type-table',
            'form-group-container',
            'form-row-container',
            'table-cell-item'
        ];

        /** cleanup the html */
        $html.removeAttr('class').removeAttr('style');
        $html.find('.ui-resizable-e').remove();
        $html.find('[style]').removeAttr('style');

        $html.find('[data-type="hidden"]').each(function(){
            var $parent = $(this);
            var $input  = $parent.find('input');

            $input.attr('type', 'hidden');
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

        $html.find('[data-type]').removeAttr('data-type');
        return $html;
    }

    /** preview the form */
    $('#btn-preview-form').click(function(){
        $html = createFormPreview();
        $('#form-preview').html($html);
        $('#form-preview').calx('destroy').calx();
    });

    $('#form-preview').calx();

    $('.calx-sidebar-item').draggable({
        helper : 'clone',
        revert : 'invalid'
    });

    $('#btn-save-form').click(function(){
        var rawHtml = $($formContainer.html());

        var data = {
            raw_html : minify(unescape(rawHtml.html()), {
                collapseWhitespace : true
            }),
            clear_html : minify(unescape(createFormPreview().html()), {
                collapseWhitespace : true
            }),
            action : 'calx_save_form'
        }

        $.post(ajaxurl, data);

    });

    $('html').keyup(function(e){
        if(e.keyCode == 46){
            $('#btn-remove-element').click();
        }
    })
});