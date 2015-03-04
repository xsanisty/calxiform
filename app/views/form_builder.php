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
                        <form id="calx-form-container" action="" class="calx-form-container form-hirozontal" role="form">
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
                    <div role="tabpanel" class="tab-pane" id="form-preview">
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
                        <a href="#container-element" aria-controls="container-element" role="tab" data-toggle="tab">Form Container</a>
                    </li>
                    <li role="presentation">
                        <a href="#form-element" aria-controls="form-element" role="tab" data-toggle="tab">Form Element</a>
                    </li>
                </ul>

                <!-- Tab panes -->
                <div class="tab-content">
                    <div role="tabpanel" class="tab-pane active" id="container-element">
                        <div style="height: 250px; overflow-y: auto">
                            <div class="calx-box calx-sidebar-item form-container" >
                                Form Group Container
                                <div class="form-group form-item type-formgroup" style="border:dashed 1px #333; height: 26px"></div>
                            </div>
                            <div class="calx-box calx-sidebar-item div-container">
                                Row Div Container
                                <div class="row-fluid form-item type-row"  style="border:dashed 1px #333; height: 26px">

                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item div-column form-element">
                                Column Div Container
                                <div class="row-item form-item" style="border:dashed 1px #333; height: 26px">
                                </div>
                            </div>

                            <div class="calx-box calx-sidebar-item form-hidden-element">
                                Hidden Input
                                <div class="form-group form-item form-group-hidden type-hiddenfield">
                                    <input class="form-control" type="text" value="hidden input" style="border:dotted 1px #333" data-type="hidden"/>
                                </div>
                            </div>

                        </div>
                    </div>

                    <div role="tabpanel" class="tab-pane" id="form-element">
                        <div style="height: 250px; overflow-y: auto">
                            <div class="calx-box calx-sidebar-item form-element">
                                <label class="control-label form-item">Form Label</label>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                Text Input
                                <div class="form-item">
                                    <input type="text" class="form-control" value="text input">
                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                Password Input
                                <div class="form-item">
                                    <input type="password" class="form-control" value="password">
                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                Text Area

                                <div class="form-item">
                                    <textarea class="form-control" value="text area"></textarea>
                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                Select Input
                                <div class="form-item">
                                    <select name="" id="" class="form-control" style="height:26px;padding: 6px 12px;"></select>
                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                Button Input
                                <div class="form-item">
                                    <button name="" id="" class="btn btn-primary btn-md btn-block" >Button</button>
                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                <div class="form-item">
                                    <div class="checkbox">
                                        <label>
                                          <input type="checkbox"> Checkbox Input
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div class="calx-box calx-sidebar-item form-element">
                                <div class="form-item">
                                    <div class="radio">
                                        <label>
                                          <input type="radio"> Radio Button
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>

        <!-- element properties -->
        <div class="calx-box calx-container hidden" id="element-properties">
            <div class="calx-sidebar-title">
                Element Properties
            </div>
            <div class="calx-sidebar-content" style="max-height:200px; overflow-y:auto">
                <table class="table table-condensed">
                    <thead>
                        <tr>
                            <td class="calx-center"><strong>Property</strong></td>
                            <td class="calx-center"><strong>Value</strong></td>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Cell ID</td>
                            <td><input type="text" value="" class="property-field"/></td>
                        </tr>
                        <tr>
                            <td>Class</td>
                            <td><input type="text" value="" class="property-field"/></td>
                        </tr>
                        <tr>
                            <td>Grid</td>
                            <td>
                                <select name="class_grid" id="class_grid" class="property-field">
                                    <?php for ($i=1; $i<=12;$i++ ):?>
                                    <option value="col-lg-<?php echo $i ?>">col-lg-<?php echo $i ?></option>
                                    <?php endfor ?>
                                </select>
                            </td>
                        </tr>
                        <tr>
                            <td>Offset</td>
                            <td>
                                <select name="class_grid" id="class_grid" class="property-field">
                                    <?php for ($i=1; $i<=12;$i++ ):?>
                                    <option value="col-offset-lg-<?php echo $i ?>">col-offset-lg-<?php echo $i ?></option>
                                    <?php endfor ?>
                                </select>
                            </td>
                        </tr>
                        <tr>
                            <td>Formula</td>
                            <td><input type="text" value="" class="property-field"/></td>
                        </tr>
                        <tr>
                            <td>Format</td>
                            <td><input type="text" value="" class="property-field"/></td>
                        </tr>
                        <tr>
                            <td>Value</td>
                            <td><input type="text" value="" class="property-field"/></td>
                        </tr>
                        <tr>
                            <td>Label</td>
                            <td><input type="text" value="" class="property-field"/></td>
                        </tr>
                        <tr>
                            <td colspan="2" class="calx-center">
                                <button class="btn btn-primary">Save</button>
                                <button class="btn btn-danger">Remove</button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
    <div class="clear"></div>
</div>

<div class="modal fade" id="calx-form-preview-modal">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                </button>
                <h4 class="modal-title">Preview</h4>
            </div>

            <div class="modal-body">
                <p>
                    Lorem ipsum dolor sit amet, consectetur adipisicing elit. Quaerat aut nihil, ea laudantium consequuntur natus nesciunt excepturi deleniti. Autem iste doloribus quod ab beatae odio veritatis alias omnis, maxime earum.
                </p>
            </div>
        </div>
    </div>
</div>