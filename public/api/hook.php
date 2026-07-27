<?php

include 'session.php';

ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);

error_reporting(E_ALL);

$DB_CFG = 'hook_db.php';
if (file_exists($DB_CFG)) {
    include $DB_CFG;
} else {
    $DB_STATE = 0;
}

if ($DB_STATE !== 1) {
    echo json_encode([
        'status' => false,
        'error' => 'Database connection is not established. Please check your database configuration.'
    ]);
    exit;
}

$authenticated = isUserAuthenticated($mconn);

if (!$authenticated['auth']) {
    echo json_encode([
        'status' => false,
        'error' => 'User not authenticated. Please log in to access this resource.'
    ]);
    exit;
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
        case 'data':
            try {
                // Fetch Categories
                $stmt = $mconn->prepare("SELECT * FROM em_categories ORDER BY reg_date DESC");
                $stmt->execute();
                $cats = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                // Fetch Current Month Transactions
                $curr_ym = date('Y-m');
                $stmt = $mconn->prepare("
                    SELECT uid, type, title, amount, category, category_id, DATE(date) AS date 
                    FROM em_transactions 
                    WHERE date >= CONCAT(?, '-01') 
                      AND date < DATE_FORMAT(CONCAT(?, '-01') + INTERVAL 1 MONTH, '%Y-%m-%d') 
                    ORDER BY uid DESC
                ");
                $stmt->bind_param("ss", $curr_ym, $curr_ym);
                $stmt->execute();
                $em_transactions = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                // Fetch Previous Month Data
                $dtt = DateTime::createFromFormat("Y-m", $curr_ym);
                $dtt->modify("first day of previous month");
                $prevMonth = $dtt->format("Y-m");

                $stmt = $mconn->prepare("
                    SELECT 
                        CAST(COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS SIGNED) AS total_income, 
                        CAST(COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS SIGNED) AS total_expense, 
                        CAST(COUNT(*) AS SIGNED) AS total_transactions 
                    FROM em_transactions 
                    WHERE LEFT(date, 7) = ?
                ");
                $stmt->bind_param("s", $prevMonth);
                $stmt->execute();
                $pre_mon = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                // 6-Month Historical Data
                $neuro_month_xb = new DateTime($curr_ym . '-01');
                $neuro_month_xb->modify('-1 month');
                $neuro_month_db = $neuro_month_xb->format('Y-m');

                $sixm_data = [
                    'MK' => [],
                    'M' => [],
                    'I' => [],
                    'E' => []
                ];

                $neuro_month_xb->modify('-4 months');

                for ($i = 0; $i < 6; $i++) {
                    $sixm_data['MK'][] = $neuro_month_xb->format('Y-m');
                    $sixm_data['M'][] = $neuro_month_xb->format('M');
                    $sixm_data['I'][] = 0;
                    $sixm_data['E'][] = 0;
                    $neuro_month_xb->modify('+1 month');
                }

                $stmt = $mconn->prepare("
                    SELECT
                        DATE_FORMAT(date, '%b') AS M,
                        DATE_FORMAT(date, '%Y-%m') AS MK,
                        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS I,
                        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS E
                    FROM em_transactions
                    WHERE date >= (
                            STR_TO_DATE(CONCAT(?, '-01'), '%Y-%m-%d') 
                            - INTERVAL 5 MONTH
                        )
                      AND date < (
                            STR_TO_DATE(CONCAT(?, '-01'), '%Y-%m-%d') 
                            + INTERVAL 1 MONTH
                        )
                    GROUP BY 
                        YEAR(date), 
                        MONTH(date), 
                        M, 
                        MK
                    ORDER BY 
                        YEAR(date) ASC, 
                        MONTH(date) ASC
                ");

                $stmt->bind_param("ss", $neuro_month_db, $neuro_month_db);
                $stmt->execute();
                $neuro_dat = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                foreach ($neuro_dat as $row) {
                    $rx = array_search($row['MK'], $sixm_data['MK']);

                    if ($rx !== false) {
                        $sixm_data['I'][$rx] = (int) $row['I'];
                        $sixm_data['E'][$rx] = (int) $row['E'];
                        $sixm_data['M'][$rx] = $row['M'];
                    }
                }

                $stmt = $mconn->prepare("
                        SELECT
                            c.*,
                                (
                                (SELECT COUNT(*) FROM sells s WHERE s.cs_token = c.uid) +
                                (SELECT COUNT(*) FROM profiles p WHERE p.cs_token = c.uid)
                                                                                            ) AS active_product
                                FROM customers c
                                ORDER BY c.reg_date DESC
                        ");
                $stmt->execute();
                $customers = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                $stmt = $mconn->prepare("SELECT * FROM products ORDER BY reg_date ASC");
                $stmt->execute();
                $products = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                $stmt = $mconn->prepare("SELECT * FROM bk_cred WHERE id = 1");
                $stmt->execute();
                $bkash_credentials = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                $stmt = $mconn->prepare("SELECT * FROM panel WHERE id = 1");
                $stmt->execute();
                $panel = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                echo json_encode([
                    'status' => true,
                    'year_month' => $curr_ym,
                    'categories' => $cats,
                    'em_transactions' => $em_transactions,
                    'prev_month_data' => $pre_mon,
                    'sixm_data' => $sixm_data,
                    'customers' => $customers,
                    'products' => $products,
                    'bk_cred'=> $bkash_credentials,
                    'panel' => $panel
                ]);

            } catch (mysqli_sql_exception $e) {
                echo json_encode([
                    'status' => false,
                    'error' => 'Failed to retrieve categories. Please try again. ' . $e->getMessage()
                ]);
                exit;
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