<?php
define('__HOOK_AUTHX__', true);

$DB_CFG = 'api/hook_db.php';
if (file_exists($DB_CFG)) {
  include $DB_CFG;
} else {
  $DB_STATE = 0;
}

include 'api/session.php';

$STATE = 0;
$Authenticated = false;

if ($DB_STATE === 0) {
  $STATE = 1;
} elseif ($DB_STATE === 1) {
  $user_role = "admin";
  try {
    $stmt = $mconn->prepare("SELECT * FROM user WHERE role = ? LIMIT 1");
    $stmt->bind_param("s", $user_role);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if (!$user) {
      $STATE = 2;
    }
  } catch (mysqli_sql_exception $e) {
    $STATE = 3;
  }
} elseif ($DB_STATE === 2) {
  $STATE = 3;
}

if ($DB_STATE === 1) {
  $xauth = isUserAuthenticated($mconn);
  if ($xauth['auth']) {
    $Authenticated = true;
  } else {
    $Authenticated = false;
  }
}



?>

<!doctype html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>hook</title>
  <script type="module" crossorigin src="/assets/mainr2x.js"></script>
  <link rel="stylesheet" crossorigin href="/assets/mainr2x.css">
</head>

<body class="bg-theme-cs md:bg-theme-cs-content min-h-dvh">
  <main data-state="<?php echo $STATE; ?>" data-auth="<?php echo $Authenticated ? 'true' : 'false'; ?>" id="root">
  </main>
  <div id="m-root"></div>
</body>

</html>

<?php
exit;
?>