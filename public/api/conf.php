<?php

include 'auth.php';



$hook = $_GET['k'] ?? null;
$initd = json_decode(file_get_contents('php://input'), true);


$db_tables = [
    'user',
    'em_categories',
    'em_transactions',
    'customers',
    'products',
    'stock',
    'sells',
    'sells_shared',
    'profiles',
    'bk_token',
    'bk_cred',
    'orders',
    'panel'
];

try {

    switch ($hook) {
        case 'changepwd':

            $username = trim($initd['user'] ?? '');
            $password = trim($initd['pass'] ?? '');

            if ($username === '' || $password === '') {
                echo json_encode([
                    'status' => false,
                    'error' => 'Username and password cannot be blank or contain only spaces.'
                ]);

                exit;
            }

            $user_role = "admin";

            try {

                $hashed_pass = password_hash($password, PASSWORD_DEFAULT);
                $stmt = $mconn->prepare("UPDATE user SET passwd = ? , username = ? WHERE role = ?");
                $stmt->bind_param("sss", $hashed_pass, $username, $user_role);
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare("DELETE FROM session");
                $stmt->execute();
                $stmt->close();


                echo json_encode(['status' => true]);

            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to update password. Please try again.']);
                exit;
            }


            break;
        case 'changebkash':

            $username = trim($initd['user'] ?? '');
            $password = trim($initd['pass'] ?? '');
            $app_key = trim($initd['app_key'] ?? '');
            $app_secret = trim($initd['app_secret'] ?? '');

            if ($username === '' || $password === '' || $app_key === '' || $app_secret === '') {
                echo json_encode([
                    'status' => false,
                    'error' => 'All fields are required.'
                ]);
                exit;
            }

            try {
                // This attempts to INSERT. If id=1 already exists, it falls back to UPDATE.
                $sql = "INSERT INTO bk_cred (id, username, password, app_key, app_secret) 
                VALUES (1, ?, ?, ?, ?) 
                ON DUPLICATE KEY UPDATE 
                username = VALUES(username), 
                password = VALUES(password), 
                app_key = VALUES(app_key), 
                app_secret = VALUES(app_secret)";

                $stmt = $mconn->prepare($sql);
                $stmt->bind_param("ssss", $username, $password, $app_key, $app_secret);
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare("DELETE FROM bk_token");
                $stmt->execute();
                $stmt->close();

                echo json_encode(['status' => true]);

            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to update bKash credentials. Please try again.']);
                exit;
            }

            break;

        case 'changelink':

            $newlink = trim($initd['newlink'] ?? '');

            if ($newlink === '') {
                echo json_encode([
                    'status' => false,
                    'error' => 'All fields are required.'
                ]);
                exit;
            }

            try {
                // Attempts to INSERT id 1. If it exists, it falls back to updating the link.
                $sql = "INSERT INTO panel (id, link) 
                VALUES (1, ?) 
                ON DUPLICATE KEY UPDATE 
                link = VALUES(link)";

                $stmt = $mconn->prepare($sql);
                $stmt->bind_param("s", $newlink);
                $stmt->execute();
                $stmt->close();

                echo json_encode(['status' => true]);

            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to update link. Please try again.']);
                exit;
            }

            break;
        case 'revoke':

            try {
                $stmt = $mconn->prepare("DELETE FROM session");
                $stmt->execute();
                $stmt->close();

                echo json_encode(['status' => true]);

            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to revoke sessions. Please try again.']);
                exit;
            }


            break;

        case 'export':

            try {
                $export_data = [];

                foreach ($db_tables as $table) {
                    $result = $mconn->query("SELECT * FROM `$table`");
                    if ($result) {
                        $export_data[$table] = $result->fetch_all(MYSQLI_ASSOC);
                    } else {
                        $export_data[$table] = [];
                    }
                }

                header('Content-Type: application/json; charset=utf-8');
                echo json_encode([
                    'status' => true,
                    'data' => $export_data
                ]);


            } catch (Exception $e) {
                header('Content-Type: application/json; charset=utf-8');
                echo json_encode(['status' => false, 'error' => 'Export failed: ' . $e->getMessage()]);
                exit;
            }

            break;

        case 'import':
            $import_data = $initd['data'] ?? $initd;

            if (empty($import_data) || !is_array($import_data)) {
                echo json_encode(['status' => false, 'error' => 'No valid data provided for import.']);
                exit;
            }

            $mconn->begin_transaction();

            try {
                $mconn->query("SET FOREIGN_KEY_CHECKS = 0");

                foreach ($import_data as $table => $rows) {

                    // 1. STRICT SECURITY: Ensure the table name exists in your predefined $db_tables array
                    if (!in_array($table, $db_tables)) {
                        throw new Exception("Unrecognized table in import data: $table");
                    }

                    // 2. Clear the table completely and reset its AUTO_INCREMENT counter
                    $mconn->query("TRUNCATE TABLE `$table`");

                    // 3. If there is no data for this table, just leave it empty and move on


                    if (empty($rows)) {
                        continue;
                    }

                    // 4. Insert the rows dynamically
                    foreach ($rows as $row) {
                        $columns = array_keys($row);
                        $values = array_values($row);

                        // Format columns like: `sn`, `role`, `username`
                        $colNames = "`" . implode("`, `", $columns) . "`";

                        // Format placeholders like: ?, ?, ?
                        $placeholders = implode(", ", array_fill(0, count($columns), "?"));

                        $sql = "INSERT INTO `$table` ($colNames) VALUES ($placeholders)";
                        $stmt = $mconn->prepare($sql);

                        if ($stmt) {
                            // Bind all parameters as strings ('s'). MySQL implicitly converts valid strings 
                            // to INT, DATETIME, JSON, etc. This is safe and standard for dynamic inserts.
                            $types = str_repeat("s", count($values));
                            $stmt->bind_param($types, ...$values);
                            $stmt->execute();
                            $stmt->close();
                        } else {
                            throw new Exception("Failed to prepare statement for table: $table");
                        }
                    }
                }

                // Re-enable foreign key checks and save the changes
                $mconn->query("SET FOREIGN_KEY_CHECKS = 1");
                $mconn->commit();

                echo json_encode(['status' => true, 'message' => 'Database imported successfully.']);

            } catch (Exception $e) {
                // If anything went wrong, roll back all changes!
                $mconn->rollback();
                $mconn->query("SET FOREIGN_KEY_CHECKS = 1");
                echo json_encode(['status' => false, 'error' => 'Import failed: ' . $e->getMessage()]);
            }
            break;

        default:
            http_response_code(403);
            echo json_encode(['status' => false, 'error' => 'Forbidden']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['status' => false, 'error' => 'Internal Server Error.']);
}
