<?php

include 'auth.php';



$hook = $_GET['k'] ?? null;

try {

    switch ($hook) {
        case 'create-product':

            $json_dat = $_POST['data'] ?? null;

            $data = json_decode($json_dat, true);

            if (json_last_error() !== JSON_ERROR_NONE) {
                echo json_encode(['status' => false, 'error' => 'Invalid JSON data.']);
                exit;
            }

            if (!isset($_FILES['icon'])) {
                echo json_encode(['status' => false, 'error' => 'Product Icon is required.']);
                exit;
            }

            $icon = $_FILES['icon'];

            if ($icon['error'] !== UPLOAD_ERR_OK) {
                echo json_encode(['status' => false, 'error' => 'Failed to upload product icon.']);
                exit;
            }

            $ud = dirname(__DIR__) . "/imgs/";

            if (!is_dir($ud)) {
                mkdir($ud, 0775, true);
            }

            $product_name = $data['name'] ?? 'product';

            $sid = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $product_name));

            $ext = strtolower(pathinfo($icon['name'], PATHINFO_EXTENSION));

            $allowed = ['jpg', 'jpeg', 'png', 'webp'];
            if (!in_array($ext, $allowed, true)) {
                echo json_encode([
                    'status' => false,
                    'error' => 'Invalid image type.'
                ]);
                exit;
            }

            if (!getimagesize($icon['tmp_name'])) {
                echo json_encode([
                    'status' => false,
                    'error' => 'Invalid image file.'
                ]);
                exit;
            }

            $fn = $sid . "." . $ext;
            $dist = $ud . $fn;


            $reg_date = date("Y-m-d H:i:s");
            $icon_link = "https://" . $_SERVER['HTTP_HOST'] . "/imgs/" . $fn;

            if (!move_uploaded_file($icon['tmp_name'], $dist)) {
                echo json_encode([
                    "status" => false,
                    "error" => "Failed to save image."
                ]);
                exit;
            }

            try {
                $stmt = $mconn->prepare("INSERT INTO products (sid, icon, data, reg_date) VALUES (?, ?, ?, ?)");
                $stmt->bind_param("ssss", $sid, $icon_link, $json_dat, $reg_date);
                $stmt->execute();
                $id = $stmt->insert_id;
                $stmt->close();

                $stmt = $mconn->prepare("SELECT * FROM products WHERE id = ?");
                $stmt->bind_param("i", $id);
                $stmt->execute();
                $product = $stmt->get_result()->fetch_assoc();
                $stmt->close();

                echo json_encode(['status' => true, 'id' => $id, 'pdata' => $product]);



            } catch (mysqli_sql_exception $e) {
                if (file_exists($dist)) {
                    unlink($dist);
                }

                if ($e->getCode() == 1062) {
                    echo json_encode([
                        "status" => false,
                        "error" => "A product with this name already exists."
                    ]);
                } else {
                    echo json_encode([
                        "status" => false,
                        "error" => "Failed to update product."
                    ]);
                }

                exit;
            }

            break;
        case 'edit-product':

            $json_dat = $_POST['data'] ?? null;
            $id = $_POST['id'] ?? null;

            if ($id === null) {
                echo json_encode(['status' => false, 'error' => 'Product ID is required.']);
                exit;
            }

            $data = json_decode($json_dat, true);

            if (json_last_error() !== JSON_ERROR_NONE) {
                echo json_encode(['status' => false, 'error' => 'Invalid JSON data.']);
                exit;
            }

            $icon_state = true;

            if (!isset($_FILES['icon'])) {
                $icon_state = false;
            }

            $icon = $_FILES['icon'];

            if ($icon['error'] !== UPLOAD_ERR_OK) {
                $icon_state = false;
            }



            $ud = dirname(__DIR__) . "/imgs/";

            if (!is_dir($ud)) {
                mkdir($ud, 0775, true);
            }

            $product_name = $data['name'] ?? 'product';

            $sid = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $product_name));

            if ($icon_state === true) {


                $ext = strtolower(pathinfo($icon['name'], PATHINFO_EXTENSION));

                $allowed = ['jpg', 'jpeg', 'png', 'webp'];
                if (!in_array($ext, $allowed, true)) {
                    echo json_encode([
                        'status' => false,
                        'error' => 'Invalid image type.'
                    ]);
                    exit;
                }

                if (!getimagesize($icon['tmp_name'])) {
                    echo json_encode([
                        'status' => false,
                        'error' => 'Invalid image file.'
                    ]);
                    exit;
                }

                $fn = $sid . "." . $ext;
                $dist = $ud . $fn;


                $icon_link = "https://" . $_SERVER['HTTP_HOST'] . "/imgs/" . $fn;

                if (!move_uploaded_file($icon['tmp_name'], $dist)) {
                    echo json_encode([
                        "status" => false,
                        "error" => "Failed to save image."
                    ]);
                    exit;
                }
            }

            try {
                if ($icon_state === true) {
                    $stmt = $mconn->prepare("UPDATE products SET icon = ?, data = ? WHERE id = ?");
                    $stmt->bind_param("ssi", $icon_link, $json_dat, $id);
                } else {
                    $stmt = $mconn->prepare("UPDATE products SET data = ? WHERE id = ?");
                    $stmt->bind_param("si", $json_dat, $id);
                }

                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare("SELECT * FROM products WHERE id = ?");
                $stmt->bind_param("i", $id);
                $stmt->execute();
                $product = $stmt->get_result()->fetch_assoc();
                $stmt->close();

                echo json_encode(['status' => true, 'id' => $id, 'pdata' => $product]);



            } catch (mysqli_sql_exception $e) {
                if (file_exists($dist)) {
                    unlink($dist);
                }

                if ($e->getCode() == 1062) {
                    echo json_encode([
                        "status" => false,
                        "error" => "A product with this name already exists."
                    ]);
                } else {
                    echo json_encode([
                        "status" => false,
                        "error" => "Failed to update product."
                    ]);
                }

                exit;
            }

            break;

        case 'deleteprod':

            $initd = json_decode(file_get_contents('php://input'), true);
            $sid = $initd['del_id'] ?? null;

            if ($sid === null) {
                echo json_encode(['status' => false, 'error' => 'Product ID is required for deletion.']);
                exit;
            }

            try {

                $stmt = $mconn->prepare("DELETE FROM profiles WHERE accid = ? ");
                $stmt->bind_param(
                    "s",
                    $sid
                );
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare("DELETE FROM sells_shared WHERE accid = ? ");
                $stmt->bind_param(
                    "s",
                    $sid
                );
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare("DELETE FROM sells WHERE accid = ? ");
                $stmt->bind_param(
                    "s",
                    $sid
                );
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare("DELETE FROM stock WHERE accid = ?");
                $stmt->bind_param("s", $sid);
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare("DELETE FROM products WHERE sid = ?");
                $stmt->bind_param("s", $sid);
                $stmt->execute();
                $stmt->close();

                echo json_encode(['status' => true]);
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to delete Product. Please try again.']);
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
