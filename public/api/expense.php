<?php

include 'auth.php';

$hook = $_GET['k'] ?? null;
$initd = json_decode(file_get_contents('php://input'), true);

if (!is_array($initd)) {
    http_response_code(403);
    echo json_encode(['status' => false, 'error' => 'Forbidden']);
    exit;
}


try {

    switch ($hook) {
        case 'add-category':
            $category_name = trim($initd['category_name'] ?? '');
            $category_type = trim($initd['category_type'] ?? '');
            $default_amount = $initd['default_amount'] ?? 0;
            $cat_currency = "BDT";
            $reg = date('Y-m-d H:i:s');

            if ($category_name === '' || $category_type === '' || $default_amount === '') {
                echo json_encode([
                    'status' => false,
                    'error' => 'Category details cannot be blank or contain only spaces.'
                ]);

                exit;
            }

            try {
                $stmt = $mconn->prepare("INSERT INTO em_categories (cat_name, cat_type, cat_amount, cat_currency, reg_date) VALUES (?, ?, ?, ?, ?)");
                $stmt->bind_param("ssdss", $category_name, $category_type, $default_amount, $cat_currency, $reg);
                $stmt->execute();
                $uid = $stmt->insert_id;
                $stmt->close();
                echo json_encode(['status' => true, 'cat_arr' => ['uid' => $uid, 'cat_name' => $category_name, 'cat_type' => $category_type, 'cat_amount' => $default_amount, 'cat_currency' => $cat_currency, 'reg_date' => $reg]]);
            } catch (mysqli_sql_exception $e) {
                if ($e->getCode() === 1062) {
                    echo json_encode(['status' => false, 'error' => 'This category already exists.']);
                } else {
                    echo json_encode(['status' => false, 'error' => 'Failed to add category. Please try again.']);
                }
                exit;
            }
            break;

        case 'edit-category':
            $category_name = trim($initd['category_name'] ?? '');
            $category_type = trim($initd['category_type'] ?? '');
            $default_amount = $initd['default_amount'] ?? 0;
            $cat_currency = "BDT";
            $uid = $initd['uid'] ?? null;

            if ($category_name === '' || $category_type === '' || $default_amount === '' || $uid === null) {
                echo json_encode([
                    'status' => false,
                    'error' => 'Category details cannot be blank or contain only spaces, and UID must be provided.'
                ]);
                exit;
            }

            try {
                $stmt = $mconn->prepare("UPDATE em_categories SET cat_name = ?, cat_type = ?, cat_amount = ?, cat_currency = ? WHERE uid = ?");
                $stmt->bind_param("ssdsi", $category_name, $category_type, $default_amount, $cat_currency, $uid);
                $stmt->execute();
                $affected_rows = $stmt->affected_rows;
                $stmt->close();
                echo json_encode(['status' => true]);
            } catch (mysqli_sql_exception $e) {
                if ($e->getCode() === 1062) {
                    echo json_encode(['status' => false, 'error' => 'This category already exists.']);
                } else {
                    echo json_encode(['status' => false, 'error' => 'Failed to edit category. Please try again.']);
                }
                exit;
            }
            break;

        case 'delete-category':

            try {
                $cat_id = $initd['del_id'] ?? null;

                if ($cat_id === null) {
                    echo json_encode(['status' => false, 'error' => 'Category ID is required for deletion.']);
                    exit;
                }

                $stmt = $mconn->prepare("DELETE FROM em_categories WHERE uid = ?");
                $stmt->bind_param("i", $cat_id);
                $stmt->execute();
                $affected_rows = $stmt->affected_rows;
                $stmt->close();

                if ($affected_rows > 0) {
                    echo json_encode(['status' => true]);
                } else {
                    echo json_encode(['status' => false, 'error' => 'No category found with the provided ID.']);
                }
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to delete category. Please try again.']);
                exit;
            }

            break;
        case 'add-transaction':
            $title = trim($initd['title'] ?? '');
            $default_amount = $initd['defaultAmount'] ?? 0;
            $category = trim($initd['category'] ?? 'Default Category');
            $category_id = $initd['categoryId'] ?? "NA";
            $transaction_date = $initd['transactionDate'] ?? date('Y-m-d H:i:s');
            $currency = "BDT";
            $type = trim($initd['type'] ?? 'income');

            if ($title === '' || $default_amount === '') {
                echo json_encode([
                    'status' => false,
                    'error' => 'Transaction details cannot be blank or contain only spaces, and all fields must be provided.'
                ]);
                exit;
            }

            try {
                $stmt = $mconn->prepare("INSERT INTO em_transactions (title, amount, category, category_id, currency, type, date) VALUES (?, ?, ?, ?, ?, ?, ?)");
                $stmt->bind_param("sssssss", $title, $default_amount, $category, $category_id, $currency, $type, $transaction_date);
                $stmt->execute();
                $uid = $stmt->insert_id;
                $stmt->close();
                echo json_encode(['status' => true, 'transaction' => ['uid' => $uid, 'title' => $title, 'amount' => $default_amount, 'category' => $category, 'category_id' => $category_id, 'currency' => $currency, 'type' => $type, 'date' => $transaction_date]]);
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to add transaction. Please try again.' . $e->getMessage()]);
                exit;
            }
            break;
        case 'edit-transaction':
            $uid = $initd['uid'] ?? null;
            $title = trim($initd['title'] ?? '');
            $default_amount = $initd['defaultAmount'] ?? 0;
            $category = trim($initd['category'] ?? 'Default Category');
            $category_id = $initd['category_id'] ?? "NA";
            $transaction_date = $initd['transactionDate'] ?? date('Y-m-d H:i:s');
            $currency = "BDT";
            $type = trim($initd['type'] ?? 'income');

            if ($uid === null || $title === '' || $default_amount === '') {
                echo json_encode([
                    'status' => false,
                    'error' => 'Transaction details cannot be blank or contain only spaces, and all fields must be provided.'
                ]);
                exit;
            }

            try {
                $stmt = $mconn->prepare("UPDATE em_transactions SET title = ?, amount = ?, category = ?, category_id = ?, currency = ?, type = ?, date = ? WHERE uid = ?");
                $stmt->bind_param("sssssssi", $title, $default_amount, $category, $category_id, $currency, $type, $transaction_date, $uid);
                $stmt->execute();
                $affected_rows = $stmt->affected_rows;
                $stmt->close();
                echo json_encode(['status' => true]);
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to edit transaction. Please try again.']);
                exit;
            }
            break;
        case 'delete-transaction':
            $uid = $initd['del_id'] ?? null;

            if ($uid === null) {
                echo json_encode(['status' => false, 'error' => 'Transaction ID is required for deletion.']);
                exit;
            }

            try {


                $stmt = $mconn->prepare("DELETE FROM em_transactions WHERE uid = ?");
                $stmt->bind_param("i", $uid);
                $stmt->execute();
                $affected_rows = $stmt->affected_rows;
                $stmt->close();

                echo json_encode(['status' => true]);
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to delete transaction. Please try again.']);
                exit;
            }
            break;
        case 'data':

            $year_month = $initd['year_month'] ?? date('Y-m');
            if ($year_month === '') {
                echo json_encode(['status' => false, 'error' => 'Year and month cannot be blank.']);
                exit;
            }

            try {
                $transactions = [];
                $stmt = $mconn->prepare("SELECT uid, type, title, amount, category, category_id, DATE(date) AS date FROM em_transactions WHERE date >= CONCAT(?, '-01') AND date < DATE_FORMAT(CONCAT(?, '-01') + INTERVAL 1 MONTH, '%Y-%m-%d') ORDER BY uid DESC");
                $stmt->bind_param("ss", $year_month, $year_month);
                $stmt->execute();
                $em_transactions = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                $dtt = DateTime::createFromFormat("Y-m", $year_month);
                $dtt->modify("first day of previous month");

                $prevMonth = $dtt->format("Y-m");

                $stmt = $mconn->prepare("SELECT CAST(COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS SIGNED) AS total_income, CAST(COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS SIGNED) AS total_expense, CAST(COUNT(*) AS SIGNED) AS total_transactions FROM em_transactions WHERE LEFT(date, 7) = ?");
                $stmt->bind_param("s", $prevMonth);
                $stmt->execute();
                $pre_mon = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();


                // 6-Month Historical Data
                $neuro_month_xb = new DateTime($year_month . '-01');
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


                echo json_encode([
                    'status' => true,
                    'em_transactions' => $em_transactions,
                    'prev_month_data' => $pre_mon,
                    'sixm_data' => $sixm_data
                ]);

                break;
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to delete transaction. Please try again.']);
                exit;
            }

        default:
            http_response_code(403);
            echo json_encode(['status' => false, 'error' => 'Forbidden']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['status' => false, 'error' => 'Internal Server Error.']);
}
