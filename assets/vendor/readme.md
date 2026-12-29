# Libraries

| Folder | Version | License | Source |
| --- | --- | --- | --- |
| `datatables` | 1.13.7 | MIT | https://github.com/DataTables/DataTables/tree/1.13.7 |
| `jspdf` | 4.2.1 | MIT | https://github.com/parallax/jsPDF/tree/v4.2.1 |

`assets/js/chart.js` is Chart.js 4.4.0 (MIT, https://github.com/chartjs/Chart.js/tree/v4.4.0), and `assets/js/calx.js` is Calx 3.1.2 (MIT, https://github.com/xsanisty/calx.js). Licenses of the code in Calx are in `assets/js/calx-licenses.txt`.

jsPDF is changed in one place: the address of PDFObject on cdnjs is removed. It is for a function that the plugin does not use, and nothing should be loaded from other servers.

To update a library, replace its files and change the version here and, for DataTables, in `admin/class-calxiform-admin.php`.
