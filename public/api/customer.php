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
        case 'add-customer':
            $name = trim($initd['name'] ?? null);
            $contact = trim($initd['contact'] ?? null);
            $platform = trim($initd['platform'] ?? null);
            $token = trim($initd['token'] ?? null);
            $note = trim($initd['note'] ?? null);

            if ($name === '' || $contact === '' || $platform === '' || $token === '') {
                echo json_encode([
                    'status' => false,
                    'error' => 'Customer details cannot be blank or contain only spaces.'
                ]);

                exit;
            }

            $reg = date('Y-m-d H:i:s');
            $active = 1;

            try {
                $stmt = $mconn->prepare("INSERT INTO customers (name, contact, platform, active, token, note, reg_date) VALUES (?, ?, ?, ?, ?, ?, ?)");
                $stmt->bind_param(
                    "sssisss",
                    $name,
                    $contact,
                    $platform,
                    $active,
                    $token,
                    $note,
                    $reg
                );
                $stmt->execute();
                $id = $stmt->insert_id;
                $stmt->close();

                echo json_encode([
                    'status' => true,
                    'n_cus' => [
                        'uid' => $id,
                        'name' => $name,
                        'contact' => $contact,
                        'platform' => $platform,
                        'active' => $active,
                        'token' => $token,
                        'note' => $note,
                        'reg_date' => $reg
                    ]
                ]);

            } catch (mysqli_sql_exception $e) {
                if ($e->getCode() === 1062) {
                    echo json_encode(['status' => false, 'error' => 'This customer already exists.']);
                } else {
                    echo json_encode(['status' => false, 'error' => 'Failed to add customer. Please try again.']);
                }
                exit;
            }

            break;
        case 'delete-customer':
            $cs_id = $initd['del_id'] ?? null;

            if ($cs_id === '') {
                echo json_encode([
                    'status' => false,
                    'error' => 'Customer ID cannot be blank or contain only spaces.'
                ]);

                exit;
            }

            try {
                $stmt = $mconn->prepare("DELETE FROM customers WHERE uid = ?");
                $stmt->bind_param("i", $cs_id);
                $stmt->execute();
                $stmt->close();

                echo json_encode(['status' => true]);
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to delete customer. Please try again.']);
                exit;
            }

            break;
        case 'edit-customer':
            $cs_id = $initd['uid'] ?? null;
            $name = $initd['name'] ?? null;
            $contact = $initd['contact'] ?? null;
            $platform = $initd['platform'] ?? null;
            $token = $initd['token'] ?? null;
            $note = $initd['note'] ?? '';

            if ($cs_id === '' || $name === '' || $contact === '' || $platform === '' || $token === '') {
                echo json_encode([
                    'status' => false,
                    'error' => 'All fields are required.'
                ]);
                exit;
            }

            try {
                $stmt = $mconn->prepare("UPDATE customers SET name = ?, contact = ?, platform = ?, token = ?, note = ? WHERE uid = ?");
                $stmt->bind_param("sssssi", $name, $contact, $platform, $token, $note, $cs_id);
                $stmt->execute();
                $stmt->close();

                echo json_encode(['status' => true]);
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to edit customer. Please try again.']);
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
