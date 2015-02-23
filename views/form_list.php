<div id="calx-list" class="tab-pane row-fluid calx-container active">
    <div class="col-lg-12">
        <table class="table table-stripped-table-condensed">
            <thead>
                <tr>
                    <td><strong>Form Name</strong></td>
                    <td><strong>Short Code</strong></td>
                    <td><strong>Action</strong></td>
                    <td><strong>List</strong></td>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>some text</td>
                    <td>some text</td>
                    <td>some text</td>
                    <td>some text</td>
                </tr>
                <tr>
                    <td>some text</td>
                    <td>some text</td>
                    <td>some text</td>
                    <td>some text</td>
                </tr>
                <tr>
                    <td>some text</td>
                    <td>some text</td>
                    <td>some text</td>
                    <td>some text</td>
                </tr>
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="4">
                        <form action="" method="post">
                            <input type="hidden" value="wew" name="wew">
                            <button class="btn btn-primary">submit</button>
                        </form>
                        <script>
                            jQuery(function($){
                                $('.btn-primary').click(function(e){
                                    e.preventDefault();
                                    var url = $(location).attr('href');
                                    $.post(ajaxurl,{
                                        test:'test',
                                        action: 'calx_save_form'
                                    });
                                    alert('submitted');
                                    alert(ajaxurl);
                                })
                            });
                        </script>
                    </td>
                </tr>
            </tfoot>
        </table>
    </div>
    <div class="clear"></div>
</div>