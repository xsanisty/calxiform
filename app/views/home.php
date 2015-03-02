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
            <?php echo $form_builder ?>
        </div>
    </div>
    <div class="clear"></div>
</div>