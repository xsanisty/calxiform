<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<p>These functions are used most. Other common Excel functions work too, and you can <a href="<?php echo esc_url($this->documentation_url('formula-settings')); ?>">add your own</a>. The examples have numbers, but you can use names and cells instead.</p>

<h2>Numbers</h2>
<table class="widefat striped">
    <thead><tr><th>Function</th><th>What it does</th><th>Example</th><th>Result</th></tr></thead>
    <tbody>
        <tr><td><code>SUM</code></td><td>Adds values</td><td><code>SUM(10, 20, 30)</code></td><td>60</td></tr>
        <tr><td><code>AVERAGE</code></td><td>Average</td><td><code>AVERAGE(10, 20, 30)</code></td><td>20</td></tr>
        <tr><td><code>MEDIAN</code></td><td>Middle value</td><td><code>MEDIAN(1, 5, 30)</code></td><td>5</td></tr>
        <tr><td><code>MIN</code></td><td>Smallest value</td><td><code>MIN(10, 20)</code></td><td>10</td></tr>
        <tr><td><code>MAX</code></td><td>Largest value</td><td><code>MAX(10, 20)</code></td><td>20</td></tr>
        <tr><td><code>ROUND</code></td><td>Rounds to a number of decimals</td><td><code>ROUND(7.456, 2)</code></td><td>7.46</td></tr>
        <tr><td><code>ROUNDUP</code></td><td>Rounds up</td><td><code>ROUNDUP(7.1, 0)</code></td><td>8</td></tr>
        <tr><td><code>ROUNDDOWN</code></td><td>Rounds down</td><td><code>ROUNDDOWN(7.9, 0)</code></td><td>7</td></tr>
        <tr><td><code>ABS</code></td><td>Removes the minus sign</td><td><code>ABS(-5)</code></td><td>5</td></tr>
        <tr><td><code>SQRT</code></td><td>Square root</td><td><code>SQRT(81)</code></td><td>9</td></tr>
        <tr><td><code>MOD</code></td><td>What is left after dividing</td><td><code>MOD(100, 7)</code></td><td>2</td></tr>
    </tbody>
</table>

<h2>Conditions</h2>
<table class="widefat striped">
    <thead><tr><th>Function</th><th>What it does</th><th>Example</th><th>Result</th></tr></thead>
    <tbody>
        <tr><td><code>IF</code></td><td>One of two values</td><td><code>IF(12 &gt;= 10, "bulk", "single")</code></td><td>bulk</td></tr>
        <tr><td><code>IFS</code></td><td>The first condition that is met</td><td><code>IFS(5 &gt; 10, "high", 5 &gt; 3, "medium")</code></td><td>medium</td></tr>
        <tr><td><code>SWITCH</code></td><td>Compares with a list of values, the last one is for all others</td><td><code>SWITCH(2, 1, "small", 2, "large", "other")</code></td><td>large</td></tr>
        <tr><td><code>AND</code></td><td>True if all are true</td><td><code>AND(5 &gt; 1, 5 &lt; 10)</code></td><td>TRUE</td></tr>
        <tr><td><code>OR</code></td><td>True if one is true</td><td><code>OR(5 &gt; 10, 5 &gt; 1)</code></td><td>TRUE</td></tr>
        <tr><td><code>NOT</code></td><td>Turns it around</td><td><code>NOT(5 &gt; 10)</code></td><td>TRUE</td></tr>
        <tr><td><code>IFERROR</code></td><td>Another value if there is an error</td><td><code>IFERROR(10 / 0, 0)</code></td><td>0</td></tr>
    </tbody>
</table>

<h2>Loans and savings</h2>
<table class="widefat striped">
    <thead><tr><th>Function</th><th>What it does</th><th>Example</th><th>Result</th></tr></thead>
    <tbody>
        <tr><td><code>PMT</code></td><td>Payment per period</td><td><code>-PMT(0.06/12, 60, 20000)</code></td><td>386.66</td></tr>
        <tr><td><code>FV</code></td><td>Future value of savings</td><td><code>FV(0.05/12, 120, -200, -1000)</code></td><td>32703.47</td></tr>
        <tr><td><code>PV</code></td><td>Value today of payments</td><td><code>PV(0.05/12, 60, -200)</code></td><td>10598.14</td></tr>
        <tr><td><code>NPER</code></td><td>Number of payments</td><td><code>NPER(0.05/12, -200, 5000)</code></td><td>26.46</td></tr>
    </tbody>
</table>
<p>Money you pay is negative. Use the interest and the number of payments for the same period, such as a month.</p>
<?php $this->documentation_image('loan', 'A loan calculator that uses PMT'); ?>

<h2>Dates</h2>
<table class="widefat striped">
    <thead><tr><th>Function</th><th>What it does</th><th>Example</th><th>Result</th></tr></thead>
    <tbody>
        <tr><td><code>TODAY</code></td><td>The date of today</td><td><code>TODAY()</code></td><td>today</td></tr>
        <tr><td><code>DATE</code></td><td>Makes a date</td><td><code>YEAR(DATE(2027, 6, 12))</code></td><td>2027</td></tr>
        <tr><td><code>DAYS</code></td><td>Days between two dates, the last one first</td><td><code>DAYS(DATE(2027, 6, 19), DATE(2027, 6, 12))</code></td><td>7</td></tr>
        <tr><td><code>NETWORKDAYS</code></td><td>Working days, with the first and last day</td><td><code>NETWORKDAYS(DATE(2027, 6, 14), DATE(2027, 6, 18))</code></td><td>5</td></tr>
        <tr><td><code>YEAR, MONTH, DAY</code></td><td>A part of a date</td><td><code>MONTH(DATE(2027, 6, 12))</code></td><td>6</td></tr>
    </tbody>
</table>

<h2>Texts</h2>
<table class="widefat striped">
    <thead><tr><th>Function</th><th>What it does</th><th>Example</th><th>Result</th></tr></thead>
    <tbody>
        <tr><td><code>TEXT</code></td><td>Number as a text</td><td><code>TEXT(5, "0.00")</code></td><td>5.00</td></tr>
        <tr><td><code>UPPER, LOWER</code></td><td>Capitals or small letters</td><td><code>UPPER("save10")</code></td><td>SAVE10</td></tr>
        <tr><td><code>LEN</code></td><td>Number of characters</td><td><code>LEN("Hello")</code></td><td>5</td></tr>
        <tr><td><code>LEFT</code></td><td>The first characters</td><td><code>LEFT("Hello", 2)</code></td><td>He</td></tr>
    </tbody>
</table>
