<?php

define('__HOOK_AUTHX__', true);

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => false, 'error' => 'Method Not Allowed']);
    exit;
}

if (file_exists('hook_db.php')) {
    include 'hook_db.php';
} else {
    echo json_encode(['status' => false, 'error' => 'Database configuration not found']);
    exit;
}

if ($DB_STATE !== 1) {
    echo json_encode(['status' => false, 'error' => 'An unexpected issue occurred while attempting to establish database connection.']);
    exit;
}

$initd = json_decode(file_get_contents('php://input'), true);

if (!is_array($initd)) {
    http_response_code(403);
    echo json_encode(['status' => false, 'error' => 'Forbidden']);
    exit;
}


$user = trim($initd['user'] ?? '');
$pass = trim($initd['pass'] ?? '');
$rem = $initd['rem'] ?? false;

if ($user === '' || $pass === '') {
    echo json_encode([
        'status' => false,
        'error' => 'Username and password cannot be blank or contain only spaces'
    ]);

    exit;
}

$role = "admin";

try {
    $stmt = $mconn->prepare("SELECT username, passwd FROM user WHERE role = ? LIMIT 1");
    $stmt->bind_param("s", $role);
    $stmt->execute();
    $userda = $stmt->get_result()->fetch_assoc();

    if (!$userda) {
        echo json_encode(['status' => false, 'error' => 'Invalid username or password']);
        exit;
    }

    if (!password_verify($pass, $userda['passwd']) || $user !== $userda['username']) {
        echo json_encode(['status' => false, 'error' => 'Invalid username or password']);
        exit;
    }
} catch (mysqli_sql_exception $e) {
    echo json_encode(['status' => false, 'error' => 'An unexpected issue occurred while attempting to establish database connection.']);
    exit;
}

$sess_hash = bin2hex(random_bytes(32));
$exp_cookie = $rem ? time() + (86400 * 30) : 0;
$exp_sess = $rem ? time() + (86400 * 30) : time() + 86400;
$created = date('Y-m-d H:i:s');
$sess_len = $rem ? '30D' : '1D';

try {
    $sess_exp = date('Y-m-d H:i:s', $exp_sess);
    $browser = browserName($_SERVER['HTTP_USER_AGENT'] ?? 'Unknown');
    $stmt = $mconn->prepare("INSERT INTO session (session_hash, session_len, created_at, expires_at, user_ip, user_browser) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssss", $sess_hash, $sess_len, $created, $sess_exp, $_SERVER['REMOTE_ADDR'], $browser);
    $stmt->execute();

    setcookie("sess_hash", $sess_hash, [
        'expires' => $exp_cookie,
        'path' => '/',
        'httponly' => true,
        'secure' => true,
        'samesite' => 'Strict'
    ]);

    echo json_encode(['status' => true]);

} catch (mysqli_sql_exception $e) {
    echo json_encode(['status' => false, 'error' => 'Failed to create session. Please try again.']);
    exit;
}

function browserName(string $user_agent) {
    if (empty($user_agent)) {
        return 'Unknown';
    }

    $ua = strtolower($user_agent);

    if (strpos($ua, 'edg') !== false) return 'Edge';
    if (strpos($ua, 'opr') !== false || strpos($ua, 'opera') !== false) return 'Opera';
    if (strpos($ua, 'chrome') !== false) return 'Chrome';
    if (strpos($ua, 'safari') !== false) return 'Safari';
    if (strpos($ua, 'firefox') !== false) return 'Firefox';
    if (strpos($ua, 'msie') !== false || strpos($ua, 'trident') !== false) return 'Internet Explorer';

    return 'Unknown';
}

?>