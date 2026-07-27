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

        case 'ordersdata':

            $year_month = $initd['date'] ?? date('Y-m');

            try {

                $stmt = $mconn->prepare("SELECT id, cs_token, accid, date, total_items, total_amount, paid_amount, bk_pmid, trx_id, cs_msisdn, pm_status, status FROM orders WHERE status = 'completed' AND type = 'new'
                                            AND date >= CONCAT(?, '-01') AND date < DATE_FORMAT(CONCAT(?, '-01') + INTERVAL 1 MONTH, '%Y-%m-%d')
                                            ORDER BY date DESC
                                        ");

                $stmt->bind_param("ss", $year_month, $year_month);
                $stmt->execute();

                $neword = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

                $stmt->close();


                echo json_encode([
                    'status' => true,
                    'neworders' => $neword
                ]);

            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(['status' => false, 'error' => 'Failed to retrieve orders data.' . $e->getMessage()]);
                exit;
            }

            break;
        case 'reordersdata':

            $year_month = $initd['date'] ?? date('Y-m');

            try {

                $stmt = $mconn->prepare("SELECT id, cs_token, accid, date, total_items, total_amount, paid_amount, bk_pmid, trx_id, cs_msisdn, pm_status, status FROM orders WHERE status = 'completed' AND type = 'renew'
                                            AND date >= CONCAT(?, '-01') AND date < DATE_FORMAT(CONCAT(?, '-01') + INTERVAL 1 MONTH, '%Y-%m-%d')
                                            ORDER BY date DESC
                                        ");

                $stmt->bind_param("ss", $year_month, $year_month);
                $stmt->execute();

                $neword = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

                $stmt->close();


                echo json_encode([
                    'status' => true,
                    'neworders' => $neword
                ]);

            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(['status' => false, 'error' => 'Failed to retrieve orders data.' . $e->getMessage()]);
                exit;
            }

            break;

        case 'cdata':

            $id = $initd['id'] ?? null;

            try {

                $stmt = $mconn->prepare("SELECT order_cdata FROM orders WHERE id = ?");
                $stmt->bind_param("i", $id);
                $stmt->execute();

                $result = $stmt->get_result();
                $cdata = $result->fetch_assoc();

                $stmt->close();


                echo json_encode([
                    'status' => true,
                    'cdata' => json_decode($cdata['order_cdata'], true)
                ]);

            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(['status' => false, 'error' => 'Failed to retrieve orders data.' . $e->getMessage()]);
                exit;
            }

            break;
        case 'delete':
            $uid = $initd['del_id'] ?? null;

            if ($uid === null) {
                echo json_encode(['status' => false, 'error' => 'Transaction ID is required for deletion.']);
                exit;
            }

            try {

                $stmt = $mconn->prepare("DELETE FROM orders WHERE id = ?");
                $stmt->bind_param("i", $uid);
                $stmt->execute();
                $stmt->close();

                echo json_encode(['status' => true]);
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to delete order. Please try again.']);
                exit;
            }
            break;


        default:
            http_response_code(403);
            echo json_encode(['status' => false, 'error' => 'Forbidden']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['status' => false, 'error' => 'Internal Server Error.' . $e->getMessage()]);
}
