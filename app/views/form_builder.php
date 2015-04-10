<div id="calx-builder" class="row-fluid calx-container">
    <div class="col-lg-9">
        <div class="calx-box">
            <div role="tabpanel">

                <!-- Nav tabs -->
                <ul class="nav nav-tabs" role="tablist">
                    <li role="presentation" class="active">
                        <a href="#form-designer" aria-controls="form-designer" role="tab" data-toggle="tab">Designer</a>
                    </li>
                    <li role="presentation">
                        <a href="#javascript-editor" aria-controls="javascript-editor" role="tab" data-toggle="tab">Javascript</a>
                    </li>
                    <li role="presentation">
                        <a href="#form-setting" aria-controls="form-setting" role="tab" data-toggle="tab">Setting</a>
                    </li>
                    <li role="presentation">
                        <a href="#form-preview" aria-controls="form-preview" role="tab" data-toggle="tab"  id="btn-preview-form">Preview</a>
                    </li>
                </ul>


                <!-- Tab panes -->
                <div class="tab-content">
                    <div role="tabpanel" class="tab-pane active" id="form-designer">
                        <form id="calx-form-container" action="<?php echo $adminUrl ?>" class="calx-form-container form-hirozontal" role="form">
                            <div class="calx-formgroup-container" style="min-height:30px;padding: 3px">

                            </div>
                        </form>

                        <div class="calx-sidebar-title">
                            <button id="btn-remove-element" class="btn btn-warning pull-right" style="margin-right: 5px">Remove Selected</button>
                            <a href="<?php echo $calxUrl ?>" class="btn btn-danger pull-right" style="margin-right: 5px">Cancel</a>
                            <button id="btn-save-form" class="btn btn-success pull-right" style="margin-right: 5px">Save</button>
                            <div class="clear"></div>
                        </div>
                    </div>
                    <div role="tabpanel" class="tab-pane" id="javascript-editor">
                        <div>javascript editor</div>
                    </div>

                    <div role="tabpanel" class="tab-pane" id="form-setting">
                        <div>form setting</div>
                    </div>
                    <div role="tabpanel" class="tab-pane form-preview" id="form-preview">
                        preview
                    </div>
                </div>

            </div>
        </div>
    </div>
    <div class="col-lg-3">
        <!-- available elements -->
        <div class="calx-box">

            <div role="tabpanel">

                <!-- Nav tabs -->
                <ul class="nav nav-tabs" role="tablist">
                    <li role="presentation" class="active">
                        <a href="#container-element" aria-controls="container-element" role="tab" data-toggle="tab">Container</a>
                    </li>
                    <li role="presentation">
                        <a href="#form-element" aria-controls="form-element" role="tab" data-toggle="tab">Form</a>
                    </li>
                    <li role="presentation">
                        <a href="#table-element" aria-controls="table-element" role="tab" data-toggle="tab">Table</a>
                    </li>
                </ul>

                <!-- Tab panes -->
                <div class="tab-content">
                    <div role="tabpanel" class="tab-pane active" id="container-element">
                        <div style="height: 250px; overflow-y: auto">
                            <div class="calx-box calx-sidebar-item form-container" >
                                Form Group Container
                                <div class="form-group form-item type-formgroup pseudo-container"></div>
                            </div>
                            <div class="calx-box calx-sidebar-item div-container">
                                Row Div Container
                                <div class="row-fluid form-item type-row pseudo-container">

                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item div-column">
                                Column Div Container
                                <div class="row-item pseudo-container" data-type="column">
                                </div>
                            </div>

                        </div>
                    </div>

                    <div role="tabpanel" class="tab-pane" id="form-element">
                        <div style="height: 250px; overflow-y: auto">
                            <div class="calx-box calx-sidebar-item form-element">
                                <label class="control-label form-item" data-type="label">Form Label</label>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                Text Input
                                <div class="form-item" data-type="input">
                                    <input type="text" class="form-control" value="text input">
                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item form-hidden-element">
                                Hidden Input
                                <div class="form-group form-item form-group-hidden type-hiddenfield" data-type="hidden">
                                    <input class="form-control" type="text" value="hidden input" style="border:dotted 1px #333"/>
                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                Select Input
                                <div class="form-item" data-type="select">
                                    <select name="" id="" class="form-control" style="height:26px;padding: 6px 12px;"></select>
                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                <div class="form-item" data-type="checkbox">
                                    <div class="checkbox">
                                        <label>
                                          <input type="checkbox"> Checkbox Input
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                <div class="form-item" data-type="checkbox">
                                    <div class="radio">
                                        <label>
                                          <input type="radio"> Radio Button
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                Button Input
                                <div class="form-item" data-type="button">
                                    <button name="" id="" class="btn btn-primary btn-md btn-block" >Button</button>
                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                Password Input
                                <div class="form-item" data-type="input">
                                    <input type="password" class="form-control" value="password">
                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                Text Area

                                <div class="form-item" data-type="input">
                                    <textarea class="form-control" value="text area"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div role="tabpanel" class="tab-pane" id="table-element">
                        <div style="height: 250px; overflow-y: auto">
                            <div class="calx-box calx-sidebar-item form-item table-container">
                                Table
                                <div class="pseudo-container row-item" data-type="table"></div>
                                <table class="table hidden type-table table-item"></table>
                            </div>
                            <div class="calx-box calx-sidebar-item table-element">
                                Table Header
                                <div class="pseudo-container table-item" data-type="thead"></div>
                            </div>
                            <div class="calx-box calx-sidebar-item table-element">
                                Table Body
                                <div class="pseudo-container table-item" data-type="tbody"></div>
                            </div>
                            <div class="calx-box calx-sidebar-item table-element">
                                Table Footer
                                <div class="pseudo-container table-item" data-type="tfoot"></div>
                            </div>
                            <div class="calx-box calx-sidebar-item table-row-element">
                                Table Row
                                <div class="pseudo-container table-item" data-type="tr"></div>
                            </div>
                            <div class="calx-box calx-sidebar-item table-cell-element">
                                Table Cell
                                <div class="pseudo-container table-item" data-type="td"></div>
                            </div>
                            <div class="calx-box calx-sidebar-item table-cell-element">
                                Table Cell Header
                                <div class="pseudo-container table-item" data-type="th"></div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>

        <!-- element properties -->
        <div class="calx-box calx-container hidden" id="element-properties">
            <div role="tabpanel">

                <!-- Nav tabs -->
                <ul class="nav nav-tabs" role="tablist">
                    <li role="presentation" class="active">
                        <a href="#cell-property" aria-controls="cell-property" role="tab" data-toggle="tab">Properties</a>
                    </li>
                    <li role="presentation" class="select-property">
                        <a href="#cell-options" aria-controls="cell-options" role="tab" data-toggle="tab">Options</a>
                    </li>
                </ul>

                <div class="tab-content">
                    <div role="tabpanel" class="tab-pane active" id="cell-property">
                        <div class="calx-sidebar-content" style="max-height:200px; overflow-y:auto">
                            <table class="table table-condensed table-striped">
                                <thead>
                                    <tr>
                                        <td class="calx-center"><strong>Property</strong></td>
                                        <td class="calx-center"><strong>Value</strong></td>
                                    </tr>
                                </thead>
                                <tbody id="cell-property-list">
                                    <!--<tr class="common-property">
                                        <td>Class</td>
                                        <td><input type="text"  class="property-field" id="cell-property-class"/></td>
                                    </tr>-->
                                    <tr class="common-property">
                                        <td>Cell Addr</td>
                                        <td><input type="text"  class="property-field" id="cell-property-addr"/></td>
                                    </tr>
                                    <tr class="input-property label-property hidden-property select-property column-property td-property th-property">
                                        <td>Formula</td>
                                        <td><input type="text"  class="property-field" id="cell-property-formula"/></td>
                                    </tr>
                                    <tr class="input-property label-property td-property th-property">
                                        <td>Format</td>
                                        <td><input type="text"  class="property-field" id="cell-property-format" /></td>
                                    </tr>
                                    <tr class="input-property select-property hidden-property checkbox-property">
                                        <td>Name</td>
                                        <td><input type="text"  class="property-field" id="cell-property-name" /></td>
                                    </tr>
                                    <tr class="input-property checkbox-property hidden-property td-property th-property">
                                        <td>Value</td>
                                        <td><input type="text"  class="property-field" id="cell-property-value" /></td>
                                    </tr>
                                    <tr class="checkbox-property">
                                        <td>Unchecked Value</td>
                                        <td><input type="text"  class="property-field" id="cell-property-unchecked-value" /></td>
                                    </tr>
                                    <tr class="checkbox-property label-property button-property">
                                        <td>Text</td>
                                        <td><input type="text"  class="property-field" id="cell-property-label" /></td>
                                    </tr>
                                    <tr class="common-property">
                                        <td>ID</td>
                                        <td><input type="text"  class="property-field" id="cell-property-id" /></td>
                                    </tr>
                                    <tr class="button-property">
                                        <td>Type</td>
                                        <td>
                                            <select class="property-field" id="cell-property-button-type">
                                                <option value="btn-default">default</option>
                                                <option value="btn-primary">primary</option>
                                                <option value="btn-info">info</option>
                                                <option value="btn-danger">danger</option>
                                                <option value="btn-warning">warning</option>
                                                <option value="btn-success">success</option>
                                            </select>
                                        </td>
                                    </tr>
                                    <tr class="label-property input-property checkbox-property select-property column-property button-property">
                                        <td>Grid</td>
                                        <td>
                                            <select name="class_grid" id="cell-property-grid" class="property-field">
                                                <?php for ($i=1; $i<=12;$i++ ):?>
                                                <option value="col-lg-<?php echo $i ?>"><?php echo $i ?> Grid<?php echo ($i > 1) ? 's' : ''?></option>
                                                <?php endfor ?>
                                            </select>
                                        </td>
                                    </tr>
                                    <tr class="label-property input-property checkbox-property select-property column-property button-property">
                                        <td>Offset</td>
                                        <td>
                                            <select name="class_grid" id="cell-property-offset" class="property-field">
                                                <option >None</option>
                                                <?php for ($i=1; $i<=12;$i++ ):?>
                                                <option value="col-lg-offset-<?php echo $i ?>"><?php echo $i ?> Grid<?php echo ($i > 1) ? 's' : ''?></option>
                                                <?php endfor ?>
                                            </select>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div role="tabpanel" class="tab-pane select-property" id="cell-options">
                        <div class="calx-sidebar-content" style="height:200px; overflow-y:auto">
                            <table class="table table-condensed table-striped">
                                <thead>
                                    <tr>
                                        <td><strong>Value</strong></td>
                                        <td colspan="2"><strong>Label</strong></td>
                                    </tr>
                                </thead>
                                <tbody id="options-list">
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td colspan="3" class="text-center">
                                            <button class="btn btn-sm btn-primary" id="add-option">Add more</button>
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </test>
                    </div>
                </div>

                <div class="calx-sidebar-title text-center">
                    <button id="cell-property-cancel" class="btn btn-danger">Cancel</button>
                    <button id="cell-property-apply"  class="btn btn-primary" style="margin-right:5px">Apply</button>
                    <div class="clear"></div>
                </div>

            </div>
        </div>
    </div>
    <div class="clear"></div>
</div>
