<?php

if (!defined('__HOOK_AUTHX__')) {
    http_response_code(403);
    die('');
}

$DB_STATE = 1;

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $db_host = '127.0.0.1';
    $db_port = 3306;
    $db_user = 'cmon';
    $db_pass = '#awse244@';
    $db_name = 'hook';

    $mconn = new mysqli($db_host, $db_user, $db_pass, $db_name, $db_port);
    $mconn->set_charset('utf8mb4');
} catch (mysqli_sql_exception $e) {
    $DB_STATE = 2;
}

?>