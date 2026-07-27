<?php
define('__HOOK_AUTHX__', true);


function isUserAuthenticated(mysqli $conn)
{
    if (!isset($_COOKIE['sess_hash']) || empty($_COOKIE['sess_hash'])) {
        return ['auth' => false, 'msg' => 'Session cookie is missing or empty.'];
    }

    $sess_hash = $_COOKIE['sess_hash'];
    $cTime = time();

    try {
        $stmt = $conn->prepare("SELECT session_len, expires_at FROM session WHERE session_hash = ? LIMIT 1");
        $stmt->bind_param("s", $sess_hash);
        $stmt->execute();
        $result = $stmt->get_result();
        $session_data = $result->fetch_assoc();

        if (!$session_data) {
            clearSessionCookie();
            return ['auth' => false, 'msg' => 'Invalid session or session not found.'];
        }

        if ($cTime > strtotime($session_data['expires_at'])) {
            $del_stmt = $conn->prepare("DELETE FROM session WHERE session_hash = ?");
            $del_stmt->bind_param("s", $sess_hash);
            $del_stmt->execute();
            clearSessionCookie();
            
            return ['auth' => false, 'msg' => 'Session has expired.'];
        }

        return ['auth' => true, 'msg' => 'Authenticated successfully.'];

    } catch (mysqli_sql_exception $e) {
        return ['auth' => false, 'msg' => 'A database error occurred.'];
    }
}


function clearSessionCookie()
{
    setcookie("sess_hash", "", [
        'expires' => time() - 3600,
        'path' => '/',
        'httponly' => true,
        'secure' => true,
        'samesite' => 'Strict'
    ]);
}
