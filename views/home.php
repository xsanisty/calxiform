<div class="calx-builder-container">
    <div class="row-fluid">
        <div class="col-md-12">
            <h3>Calx Form Builder</h3>
        </div>
    </div>
    <div class="row-fluid" id="calx-notification-container">
        <?php if ($notifications) : ?>
            <?php foreach ($notifications as $note) {
                echo $note;
            } ?>
        <?php endif ?>
    </div>
    <div class="row-fluid">
        <div class="col-lg-12" style="padding:0">
            <div class="calx-box">
                <ul class="nav nav-tabs">
                    <li class="active"><a href="#calx-list" data-toggle="tab">Form List</a></li>
                    <li><a href="#calx-builder" data-toggle="tab">Form Editor</a></li>
                </ul>
                <div class="tab-content">
                    <?php echo $form_list ?>
                    <?php echo $form_builder ?>
                </div>
            </div>
        </div>
    </div>
    <div class="clear"></div>
</div>