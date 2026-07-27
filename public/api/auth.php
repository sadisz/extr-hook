<?php

include 'session.php';
ini_set('display_errors', 1);
ini_set('display_startup_errors', 0);

error_reporting(E_ERROR | E_PARSE);

$DB_CFG = 'hook_db.php';
if (file_exists($DB_CFG)) {
    include $DB_CFG;
} else {
    $DB_STATE = 0;
}

if ($DB_STATE !== 1) {
    echo json_encode(['status' => false, 'error' => 'Database connection is not established. Please check your database configuration.']);
    exit;
}

$authenticated = isUserAuthenticated($mconn);

if (!$authenticated['auth']) {
    echo json_encode(['status' => false, 'error' => 'User not authenticated. Please log in to access this resource.']);
    exit;
}

?>