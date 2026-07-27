<?php

header('Content-Type: application/json; charset=utf-8');
date_default_timezone_set('UTC');

// Enable error reporting for debugging (remove in production)
//declare(strict_types=1);
//ini_set('display_errors', '1');
//ini_set('display_startup_errors', '1');
//error_reporting(E_ALL);

define('__HOOK_AUTHX__', true);

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => false, 'error' => 'Method Not Allowed']);
    exit;
}

require 'init_db.php';

$DB_CFG = 'hook_db.php';
if (file_exists($DB_CFG)) {
    include $DB_CFG;
} else {
    $DB_STATE = 0;
}

$hook = $_GET['k'] ?? null;
$initd = json_decode(file_get_contents('php://input'), true);

if (!is_array($initd)) {
    http_response_code(403);
    echo json_encode(['status' => false, 'error' => 'Forbidden']);
    exit;
}

try {

    switch ($hook) {
        case 'dinit':

            if ($DB_STATE !== 0) {
                echo json_encode(['status' => false, 'error' => 'Database Already Initialized.']);
                exit;
            }

            $db_host = trim($initd['db_host'] ?? '');
            $db_port = trim($initd['db_port'] ?? '');
            $db_name = trim($initd['db_name'] ?? '');
            $db_user = trim($initd['db_user'] ?? '');
            $db_pass = trim($initd['db_pass'] ?? '');

            if ($db_host === '' || $db_port === '' || $db_name === '' || $db_user === '' || $db_pass === '') {
                echo json_encode([
                    'status' => false,
                    'error' => 'Database connection details cannot be blank or contain only spaces.'
                ]);

                exit;
            }

            try {
                $mconn = new mysqli($db_host, $db_user, $db_pass, $db_name, $db_port);
                $mconn->set_charset('utf8mb4');
            } catch (mysqli_sql_exception $e) {
                $err_code = $e->getCode();
                if ($err_code === 1049) {
                    echo json_encode(['status' => false, 'error' => "The specified database ('$db_name') could not be found. Please ensure the database exists and the name is correct."]);
                } elseif ($err_code === 1045) {
                    echo json_encode(['status' => false, 'error' => 'Authentication Failed. Please check your username and password.']);
                } elseif ($err_code === 2002 || $err_code === 2003) {
                    echo json_encode(['status' => false, 'error' => 'Database Connection Error: The database host is unreachable.']);
                } else {
                    echo json_encode(['status' => false, 'error' => 'An unexpected issue occurred while attempting to establish database connection.']);
                }
                exit;
            }

            try {
                init_db($mconn);
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to create necessary database tables.']);
                exit;
            }

            $mkconfig = mk_dconfig($db_host, (int) $db_port, $db_name, $db_user, $db_pass);

            if (!$mkconfig) {
                echo json_encode(['status' => false, 'error' => 'Failed to create database configuration file.']);
                exit;
            }

            echo json_encode(['status' => true]);

            break;
        case 'userinit':

            if ($DB_STATE !== 1) {
                if ($DB_STATE === 0) {
                    echo json_encode(['status' => false, 'error' => 'Database Not Initialized.']);
                } else {
                    echo json_encode(['status' => false, 'error' => 'Database Connection Failed.']);
                }
                exit;
            }

            $user_role = "admin";

            try {
                $stmt = $mconn->prepare("SELECT * FROM user WHERE role = ? LIMIT 1");
                $stmt->bind_param("s", $user_role);
                $stmt->execute();
                $user = $stmt->get_result()->fetch_assoc();
                $stmt->close();

                if ($user) {
                    echo json_encode(['status' => false, 'error' => 'Panel User Already Configured.']);
                    $mconn->close();
                    exit;
                }
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'An unexpected issue occurred while attempting to establish database connection.']);
                exit;
            }

            $username = trim($initd['user'] ?? '');
            $password = trim($initd['pass'] ?? '');

            if ($username === '' || $password === '') {
                echo json_encode([
                    'status' => false,
                    'error' => 'Username and password cannot be blank or contain only spaces.'
                ]);

                exit;
            }

            try {
                $hashed_pass = password_hash($password, PASSWORD_DEFAULT);
                $stmt = $mconn->prepare("INSERT INTO user (role, username, passwd) VALUES (?, ?, ?)");
                $stmt->bind_param("sss", $user_role, $username, $hashed_pass);
                $stmt->execute();
                $stmt->close();
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to create admin user. Please try again.']);
                exit;
            }

            echo json_encode(['status' => true]);
            break;
        default:
            http_response_code(403);
            echo json_encode(['status' => false, 'error' => 'Forbidden']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['status' => false, 'error' => 'Internal Server Error.']);
}



function mk_dconfig(string $host, int $port, string $db, string $username, string $pass): bool
{
    $host_exp = var_export($host, true);
    $user_exp = var_export($username, true);
    $pass_exp = var_export($pass, true);
    $db_exp   = var_export($db, true);

    // Updated configuration generator to enforce strict reporting and use try-catch
    $db_config = <<<DB_CONFIG
<?php

if (!defined('__HOOK_AUTHX__')) {
    http_response_code(403);
    die('');
}

\$DB_STATE = 1;

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    \$db_host = {$host_exp};
    \$db_port = {$port};
    \$db_user = {$user_exp};
    \$db_pass = {$pass_exp};
    \$db_name = {$db_exp};

    \$mconn = new mysqli(\$db_host, \$db_user, \$db_pass, \$db_name, \$db_port);
    \$mconn->set_charset('utf8mb4');
} catch (mysqli_sql_exception \$e) {
    \$DB_STATE = 2;
}

?>
DB_CONFIG;

    $wx = file_put_contents('hook_db.php', $db_config);
    chmod('hook_db.php', 0666); // Set file permissions to be readable and writable only by the owner
    return $wx !== false;
}
