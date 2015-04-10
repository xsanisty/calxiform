<div id="calx-list" class="tab-pane row-fluid calx-container active">
    <div class="col-lg-12">
        <table class="table table-stripped-table-condensed">
            <thead>
                <tr>
                    <td style="width:5%"><strong>ID</strong></td>
                    <td><strong>Form Name</strong></td>
                    <td style="width:15%"><strong>Short Code</strong></td>
                    <td style="width:15%"><strong>Action</strong></td>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($forms as $form): ?>
                <tr>
                    <td><?php echo $form->id ?></td>
                    <td><?php echo $form->form_name ?></td>
                    <td>[claxform id=<?php echo $form->id ?>]</td>
                    <td>
                        <a class="btn btn-sm btn-primary" href="<?php echo $builderUrl ?>&form_id=<?php echo $form->id ?>">Edit</a>
                        <a class="btn btn-sm btn-danger btn-remove" href="#" data-form-id="<?php echo $form->id ?>">Remove</a>
                    </td>
                </tr>
                <?php endforeach ?>
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="4">
                        <form action="" method="post">
                            <input type="hidden" value="wew" name="wew">
                            <button class="btn btn-primary">submit</button>
                        </form>
                    </td>
                </tr>
            </tfoot>
        </table>
    </div>
    <div class="clear"></div>
</div>