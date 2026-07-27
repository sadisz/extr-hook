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

        case 'data':
            try {

                $stmt = $mconn->prepare("SELECT * FROM stock WHERE accid = ? ORDER BY reg_date DESC");
                $stmt->bind_param("s", $initd['accid']);
                $stmt->execute();
                $stock = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                $stmt = $mconn->prepare("SELECT * FROM sells WHERE accid = ? AND sell_type = 'Full' ORDER BY reg_date DESC");
                $stmt->bind_param("s", $initd['accid']);
                $stmt->execute();
                $sells = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                $stmt = $mconn->prepare("SELECT * FROM sells WHERE accid = ? AND sell_type = 'Pro' ORDER BY reg_date DESC");
                $stmt->bind_param("s", $initd['accid']);
                $stmt->execute();
                $pro_sells = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                $stmt = $mconn->prepare("SELECT * FROM sells_shared WHERE accid = ? ORDER BY reg_date DESC");
                $stmt->bind_param("s", $initd['accid']);
                $stmt->execute();
                $shared_sells = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                $stmt = $mconn->prepare("SELECT * FROM profiles WHERE accid = ? ORDER BY reg_date DESC");
                $stmt->bind_param("s", $initd['accid']);
                $stmt->execute();
                $profiles = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
                $stmt->close();

                echo json_encode([
                    'status' => true,
                    'stocks' => $stock,
                    'sells' => $sells,
                    'shared_sells' => $shared_sells,
                    'pro_sells' => $pro_sells,
                    'profiles' => $profiles
                ]);
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(['status' => false, 'error' => 'Database connection failed.']);
                exit;
            }

            break;

        case 'ordersdata':

            $year_month = $initd['date'] ?? date('Y-m');

            try {

                $stmt = $mconn->prepare("SELECT id, cs_token, accid, date, total_items, total_amount, paid_amount, bk_pmid, trx_id, cs_msisdn, pm_status, status FROM orders WHERE status = 'completed'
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

        case 'delete-stock':
            $uid = $initd['del_id'] ?? null;

            if ($uid === null) {
                echo json_encode(['status' => false, 'error' => 'Transaction ID is required for deletion.']);
                exit;
            }

            try {

                $stmt = $mconn->prepare("DELETE FROM stock WHERE uid = ?");
                $stmt->bind_param("i", $uid);
                $stmt->execute();
                $affected_rows = $stmt->affected_rows;
                $stmt->close();

                $stmt = $mconn->prepare("DELETE FROM sells WHERE stock_id = ? ");
                $stmt->bind_param(
                    "i",
                    $uid
                );
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare("DELETE FROM sells_shared WHERE stock_id = ? ");
                $stmt->bind_param(
                    "i",
                    $uid
                );
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare("DELETE FROM profiles WHERE stock_id = ? ");
                $stmt->bind_param(
                    "i",
                    $uid
                );
                $stmt->execute();
                $stmt->close();

                echo json_encode(['status' => true]);
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to delete stock. Please try again.']);
                exit;
            }
            break;
        case 'add-stock':
            $accid = $initd['accid'] ?? null;
            $email = trim($initd['email'] ?? null);
            $password = trim($initd['password'] ?? null);
            $nameOnAccount = trim($initd['nameOnAccount'] ?? null);
            $createdCountry = trim($initd['createdCountry'] ?? null);
            $phoneNumber = trim($initd['phoneNumber'] ?? null);
            $accountCreatedDate = trim($initd['accountCreatedDate'] ?? null);
            $accountStatus = trim($initd['accountStatus'] ?? null);
            $paymentMethod = trim($initd['paymentMethod'] ?? null);
            $paymentDetails = trim($initd['paymentDetails'] ?? null);
            $nextPaymentDate = trim($initd['nextPaymentDate'] ?? '');
            $nextPaymentDate = $nextPaymentDate !== '' ? $nextPaymentDate : null;

            if ($email === '' || $password === '' || $nameOnAccount === '' || $createdCountry === '' || $accountCreatedDate === '' || $accountStatus === '' || $paymentMethod === '' || $paymentDetails === '') {
                echo json_encode([
                    'status' => false,
                    'error' => 'All fields are required.'
                ]);

                exit;
            }

            $reg = date('Y-m-d H:i:s');

            try {
                $stmt = $mconn->prepare("INSERT INTO stock (accid, email, pass, nm_on_acc, acc_country, phn_nb, acc_cr_date, status, pm, payment_details, next_pay_date,last_pr, reg_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
                $stmt->bind_param(
                    "sssssssssssss",
                    $accid,
                    $email,
                    $password,
                    $nameOnAccount,
                    $createdCountry,
                    $phoneNumber,
                    $accountCreatedDate,
                    $accountStatus,
                    $paymentMethod,
                    $paymentDetails,
                    $nextPaymentDate,
                    $reg,
                    $reg
                );
                $stmt->execute();
                $id = $stmt->insert_id;
                $stmt->close();

                echo json_encode([
                    'status' => true,
                    'stock' => [
                        'uid' => $id,
                        'email' => $email,
                        'pass' => $password,
                        'nm_on_acc' => $nameOnAccount,
                        'acc_country' => $createdCountry,
                        'phn_nb' => $phoneNumber,
                        'acc_cr_date' => $accountCreatedDate,
                        'status' => $accountStatus,
                        'pm' => $paymentMethod,
                        'payment_details' => $paymentDetails,
                        'next_pay_date' => $nextPaymentDate,
                        'last_pr' => $reg,
                        'pr_req' => 0,
                        'pw_req_by' => null
                    ]
                ]);
            } catch (mysqli_sql_exception $e) {
                if ($e->getCode() === 1062) {
                    echo json_encode(['status' => false, 'error' => 'This Stock already exists.']);
                } else {
                    echo json_encode(['status' => false, 'error' => 'Failed to add stock. Please try again.' . $e->getMessage()]);
                }
                exit;
            }


            break;

        case 'edit-stock':
            $accid = $initd['accid'] ?? null;
            $email = trim($initd['email'] ?? null);
            $password = trim($initd['password'] ?? null);
            $nameOnAccount = trim($initd['nameOnAccount'] ?? null);
            $createdCountry = trim($initd['createdCountry'] ?? null);
            $phoneNumber = trim($initd['phoneNumber'] ?? null);
            $accountCreatedDate = trim($initd['accountCreatedDate'] ?? null);
            $accountStatus = trim($initd['accountStatus'] ?? null);
            $paymentMethod = trim($initd['paymentMethod'] ?? null);
            $paymentDetails = trim($initd['paymentDetails'] ?? null);
            $nextPaymentDate = trim($initd['nextPaymentDate'] ?? '');
            $nextPaymentDate = $nextPaymentDate !== '' ? $nextPaymentDate : null;

            if ($email === '' || $password === '' || $nameOnAccount === '' || $createdCountry === '' || $accountCreatedDate === '' || $accountStatus === '' || $paymentMethod === '' || $paymentDetails === '') {
                echo json_encode([
                    'status' => false,
                    'error' => 'All fields are required.'
                ]);

                exit;
            }

            try {

                $stmt = $mconn->prepare("UPDATE stock SET pr_req = 0,pw_req_by = NULL, email = ?, pass = ?, nm_on_acc = ?, acc_country = ?, phn_nb = ?, acc_cr_date = ?, status = ?, pm = ?, payment_details = ?, next_pay_date = ? WHERE uid = ?");
                $stmt->bind_param(
                    "ssssssssssi",
                    $email,
                    $password,
                    $nameOnAccount,
                    $createdCountry,
                    $phoneNumber,
                    $accountCreatedDate,
                    $accountStatus,
                    $paymentMethod,
                    $paymentDetails,
                    $nextPaymentDate,
                    $initd['uid']
                );

                $stmt->execute();
                $id = $stmt->insert_id;
                $stmt->close();

                if ($initd['stat'] === true) {
                    $stmt = $mconn->prepare("DELETE FROM sells WHERE stock_id = ? ");
                    $stmt->bind_param(
                        "i",
                        $initd['uid']
                    );
                    $stmt->execute();
                    $stmt->close();

                    $stmt = $mconn->prepare("DELETE FROM sells_shared WHERE stock_id = ? ");
                    $stmt->bind_param(
                        "i",
                        $initd['uid']
                    );
                    $stmt->execute();
                    $stmt->close();

                    $stmt = $mconn->prepare("DELETE FROM profiles WHERE stock_id = ? ");
                    $stmt->bind_param(
                        "i",          // string
                        $initd['uid']         // integer (the category ID to edit)
                    );
                    $stmt->execute();
                    $stmt->close();


                }


                echo json_encode([
                    'status' => true,
                    'stock' => [
                        'uid' => $initd['uid'],
                        'email' => $email,
                        'pass' => $password,
                        'nm_on_acc' => $nameOnAccount,
                        'acc_country' => $createdCountry,
                        'phn_nb' => $phoneNumber,
                        'acc_cr_date' => $accountCreatedDate,
                        'status' => $accountStatus,
                        'pm' => $paymentMethod,
                        'payment_details' => $paymentDetails,
                        'next_pay_date' => $nextPaymentDate,
                        'last_pr' => $reg,
                        'pr_req' => 0,
                        'pw_req_by' => null
                    ]
                ]);
            } catch (mysqli_sql_exception $e) {
                if ($e->getCode() === 1062) {
                    echo json_encode(['status' => false, 'error' => 'This Stock already exists.']);
                } else {
                    echo json_encode(['status' => false, 'error' => 'Failed to add stock. Please try again.' . $e->getMessage()]);
                }
                exit;
            }

            break;

        case 'delete-sell':
            $uid = $initd['del_id'] ?? null;

            if ($uid === null) {
                echo json_encode(['status' => false, 'error' => 'Transaction ID is required for deletion.']);
                exit;
            }

            try {

                $stmt = $mconn->prepare("SELECT stock_id FROM sells WHERE uid = ?");
                $stmt->bind_param("i", $uid);
                $stmt->execute();
                $stock_id = $stmt->get_result()->fetch_assoc()['stock_id'];


                $stmt = $mconn->prepare("DELETE FROM sells WHERE uid = ?");
                $stmt->bind_param("i", $uid);
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare("UPDATE stock SET status = 'Available' WHERE uid = ?");
                $stmt->bind_param("i", $stock_id);
                $stmt->execute();
                $stmt->close();

                echo json_encode(['status' => true]);
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to delete stock. Please try again.']);
                exit;
            }
            break;
        case 'newsells':

            $reg = date('Y-m-d H:i:s');
            $duration = $initd['duration'] ?? 0;

            $exp_date = date('Y-m-d H:i:s', strtotime($reg . " +{$duration} days"));


            try {
                $stmt = $mconn->prepare("INSERT INTO sells (accid, stock_id, platform, price, sell_type, exp_date, cs_token, reg_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
                $stmt->bind_param(
                    "ssssssss",
                    $initd['accid'],
                    $initd['stockid'],
                    $initd['platform'],
                    $initd['price'],
                    $initd['selltype'],
                    $exp_date,
                    $initd['customer_token'],
                    $reg
                );
                $stmt->execute();
                $id = $stmt->insert_id;
                $stmt->close();

                $stmt = $mconn->prepare("UPDATE stock SET status = 'Sold' WHERE uid = ?");
                $stmt->bind_param("i", $initd['stockid']);
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare('SELECT * FROM sells WHERE uid = ?');
                $stmt->bind_param('i', $id);
                $stmt->execute();
                $result = $stmt->get_result();
                $sells_data = $result->fetch_assoc();
                $stmt->close();


                if ($initd['add_transaction'] === true) {

                    $stmt = $mconn->prepare("SELECT * FROM products WHERE sid = ?");
                    $stmt->bind_param("s", $initd['accid']);
                    $stmt->execute();
                    $res = $stmt->get_result();
                    $acc_arr = $res->fetch_assoc();
                    $stmt->close();

                    $productData = json_decode($acc_arr['data'], true);

                    $productName = $productData['name'] ?? 'Unknown';

                    $title = "{$productName} {$initd['selltype']} Sell";
                    $category = "Default Category";
                    $category_id = "NA";
                    $currency = "BDT";
                    $type = "income";


                    $stmt = $mconn->prepare("INSERT INTO em_transactions (title, amount, category, category_id, currency, type, date) VALUES (?, ?, ?, ?, ?, ?, ?)");
                    $stmt->bind_param("sssssss", $title, $initd['price'], $category, $category_id, $currency, $type, $reg);
                    $stmt->execute();
                    $id = $mconn->insert_id;
                    $stmt->close();

                }




                echo json_encode([
                    'status' => true,
                    'sell_data' => $sells_data,
                    'product_name'=> $productName,
                    'expense_id' => $id
                ]);
            } catch (mysqli_sql_exception $e) {
                if ($e->getCode() === 1062) {
                    echo json_encode(['status' => false, 'error' => 'This Stock already exists.']);
                } else {
                    echo json_encode(['status' => false, 'error' => 'Failed to add stock. Please try again.' . $e->getMessage()]);
                }
                exit;
            }

            break;

        case 'newshared':

            $reg = date('Y-m-d H:i:s');

            try {
                $stmt = $mconn->prepare("INSERT INTO sells_shared (accid, stock_id, reg_date) VALUES (?, ?, ?)");
                $stmt->bind_param(
                    "sss",
                    $initd['accid'],
                    $initd['stockid'],
                    $reg
                );
                $stmt->execute();
                $id = $stmt->insert_id;
                $stmt->close();

                $stmt = $mconn->prepare("UPDATE stock SET status = 'Sold' WHERE uid = ?");
                $stmt->bind_param("i", $initd['stockid']);
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare('SELECT * FROM sells_shared WHERE uid = ?');
                $stmt->bind_param('i', $id);
                $stmt->execute();
                $result = $stmt->get_result();
                $sells_data = $result->fetch_assoc();
                $stmt->close();
                echo json_encode([
                    'status' => true,
                    'sell_data' => $sells_data
                ]);
            } catch (mysqli_sql_exception $e) {
                if ($e->getCode() === 1062) {
                    echo json_encode(['status' => false, 'error' => 'This Stock already exists.']);
                } else {
                    echo json_encode(['status' => false, 'error' => 'Failed to add stock. Please try again.' . $e->getMessage()]);
                }
                exit;
            }

            break;
        case 'addprofile':

            $reg = date('Y-m-d H:i:s');

            $duration = $initd['duration'] ?? 0;

            $exp_date = date('Y-m-d H:i:s', strtotime($reg . " +{$duration} days"));

            try {
                $stmt = $mconn->prepare("INSERT INTO profiles (accid,stock_id,sells_id,cs_token,pname,pin,tv,status,platform,price,expire_date,reg_date) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)");
                $stmt->bind_param(
                    "siisssississ",
                    $initd['accid'],
                    $initd['stock_id'],
                    $initd['sells_id'],
                    $initd['cs_token'],
                    $initd['pname'],
                    $initd['pin'],
                    $initd['tv'],
                    $initd['status'],
                    $initd['platform'],
                    $initd['price'],
                    $exp_date,
                    $reg
                );


                $stmt->execute();
                $id = $stmt->insert_id;
                $stmt->close();

                $stmt = $mconn->prepare('SELECT * FROM profiles WHERE uid = ?');
                $stmt->bind_param('i', $id);
                $stmt->execute();
                $result = $stmt->get_result();
                $sells_data = $result->fetch_assoc();
                $stmt->close();


                if ($initd['add_transaction'] === true) {

                    $stmt = $mconn->prepare("SELECT * FROM products WHERE sid = ?");
                    $stmt->bind_param("s", $initd['accid']);
                    $stmt->execute();
                    $res = $stmt->get_result();
                    $acc_arr = $res->fetch_assoc();
                    $stmt->close();

                    $productData = json_decode($acc_arr['data'], true);

                    $productName = $productData['name'] ?? 'Unknown';

                    $title = "{$productName} Shared Sell";
                    $category = "Default Category";
                    $category_id = "NA";
                    $currency = "BDT";
                    $type = "income";


                    $stmt = $mconn->prepare("INSERT INTO em_transactions (title, amount, category, category_id, currency, type, date) VALUES (?, ?, ?, ?, ?, ?, ?)");
                    $stmt->bind_param("sssssss", $title, $initd['price'], $category, $category_id, $currency, $type, $reg);
                    $stmt->execute();
                    $id = $mconn->insert_id;
                    $stmt->close();

                }



                echo json_encode([
                    'status' => true,
                    'profile_data' => $sells_data,
                    'product_name'=> $productName,
                    'expense_id' => $id
                ]);
            } catch (mysqli_sql_exception $e) {
                if ($e->getCode() === 1062) {
                    echo json_encode(['status' => false, 'error' => 'This Stock already exists.']);
                } else {
                    echo json_encode(['status' => false, 'error' => 'Failed to add stock. Please try again.' . $e->getMessage()]);
                }
                exit;
            }

            break;

        case 'editsells':

            $reg = date('Y-m-d H:i:s');
            $duration = $initd['duration'] ?? 0;
            $uid = $initd['id'] ?? null;

            $exp_date = date('Y-m-d H:i:s', strtotime($reg . " +{$duration} days"));

            try {
                $stmt = $mconn->prepare("UPDATE sells SET platform = ?, price = ?, exp_date = ?, cs_token = ? WHERE uid = ?");
                $stmt->bind_param(
                    "ssssi",
                    $initd['platform'],
                    $initd['price'],
                    $exp_date,
                    $initd['cs_token'],
                    $uid
                );
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare('SELECT * FROM sells WHERE uid = ?');
                $stmt->bind_param('i', $uid);
                $stmt->execute();
                $result = $stmt->get_result();
                $sells_data = $result->fetch_assoc();
                $stmt->close();

                if ($initd['add_transaction'] === true) {

                    $stmt = $mconn->prepare("SELECT * FROM products WHERE sid = ?");
                    $stmt->bind_param("s", $sells_data['accid']);
                    $stmt->execute();
                    $res = $stmt->get_result();
                    $acc_arr = $res->fetch_assoc();
                    $stmt->close();

                    $productData = json_decode($acc_arr['data'], true);

                    $productName = $productData['name'] ?? 'Unknown';

                    $title = "{$productName} {$initd['type']} Sell";
                    $category = "Default Category";
                    $category_id = "NA";
                    $currency = "BDT";
                    $type = "income";


                    $stmt = $mconn->prepare("INSERT INTO em_transactions (title, amount, category, category_id, currency, type, date) VALUES (?, ?, ?, ?, ?, ?, ?)");
                    $stmt->bind_param("sssssss", $title, $initd['price'], $category, $category_id, $currency, $type, $reg);
                    $stmt->execute();
                    $id = $mconn->insert_id;
                    $stmt->close();

                }

                echo json_encode([
                    'status' => true,
                    'sell_data' => $sells_data,
                    'product_name'=> $productName,
                    'expense_id' => $id
                ]);

            } catch (mysqli_sql_exception $e) {
                if ($e->getCode() === 1062) {
                    echo json_encode(['status' => false, 'error' => 'This Stock already exists.']);
                } else {
                    echo json_encode(['status' => false, 'error' => 'Failed to add stock. Please try again.' . $e->getMessage()]);
                }
                exit;
            }

            break;

        case 'editprofile':

            $reg = date('Y-m-d H:i:s');
            $duration = $initd['duration'] ?? 0;
            $uid = $initd['uid'] ?? null;

            $exp_date = date('Y-m-d H:i:s', strtotime($reg . " +{$duration} days"));

            try {
                $stmt = $mconn->prepare("UPDATE profiles SET pname = ?, pin = ?, tv = ?, status = ?, platform = ?, price = ?, expire_date = ?, cs_token = ? WHERE uid = ?");

                $stmt->bind_param(
                    "ssissdssi",
                    $initd['pname'],
                    $initd['pin'],
                    $initd['tv'],
                    $initd['status'],
                    $initd['platform'],
                    $initd['price'],
                    $exp_date,
                    $initd['cs_token'],
                    $uid
                );
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare('SELECT * FROM profiles WHERE uid = ?');
                $stmt->bind_param('i', $uid);
                $stmt->execute();
                $result = $stmt->get_result();
                $profiles_data = $result->fetch_assoc();
                $stmt->close();


                if ($initd['add_transaction'] === true) {

                    $stmt = $mconn->prepare("SELECT * FROM products WHERE sid = ?");
                    $stmt->bind_param("s", $profiles_data['accid']);
                    $stmt->execute();
                    $res = $stmt->get_result();
                    $acc_arr = $res->fetch_assoc();
                    $stmt->close();

                    $productData = json_decode($acc_arr['data'], true);

                    $productName = $productData['name'] ?? 'Unknown';

                    $title = "{$productName} Shared Sell";
                    $category = "Default Category";
                    $category_id = "NA";
                    $currency = "BDT";
                    $type = "income";


                    $stmt = $mconn->prepare("INSERT INTO em_transactions (title, amount, category, category_id, currency, type, date) VALUES (?, ?, ?, ?, ?, ?, ?)");
                    $stmt->bind_param("sssssss", $title, $initd['price'], $category, $category_id, $currency, $type, $reg);
                    $stmt->execute();
                    $id = $mconn->insert_id;
                    $stmt->close();

                }

                echo json_encode([
                    'status' => true,
                    'profile_data' => $profiles_data,
                    'product_name'=> $productName,
                    'expense_id' => $id
                ]);

            } catch (mysqli_sql_exception $e) {
                if ($e->getCode() === 1062) {
                    echo json_encode(['status' => false, 'error' => 'This Stock already exists.']);
                } else {
                    echo json_encode(['status' => false, 'error' => 'Failed to add stock. Please try again.' . $e->getMessage()]);
                }
                exit;
            }

            break;

        case 'deleteprofile':
            $uid = $initd['del_id'] ?? null;

            if ($uid === null) {
                echo json_encode(['status' => false, 'error' => 'Transaction ID is required for deletion.']);
                exit;
            }

            try {

                $stmt = $mconn->prepare("DELETE FROM profiles WHERE uid = ?");
                $stmt->bind_param("i", $uid);
                $stmt->execute();
                $stmt->close();

                echo json_encode(['status' => true]);
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to delete Sell. Please try again.']);
                exit;
            }
            break;
        case 'delsharedsell':
            $uid = $initd['del_id'] ?? null;

            if ($uid === null) {
                echo json_encode(['status' => false, 'error' => 'Transaction ID is required for deletion.']);
                exit;
            }

            try {

                $stmt = $mconn->prepare("SELECT stock_id FROM sells_shared WHERE uid = ?");
                $stmt->bind_param("i", $uid);
                $stmt->execute();
                $stock_id = $stmt->get_result()->fetch_assoc()['stock_id'];

                $stmt = $mconn->prepare("DELETE FROM profiles WHERE sells_id = ?");
                $stmt->bind_param("i", $uid);
                $stmt->execute();
                $stmt->close();

                $stmt = $mconn->prepare("DELETE FROM sells_shared WHERE uid = ?");
                $stmt->bind_param("i", $uid);
                $stmt->execute();
                $stmt->close();


                $stmt = $mconn->prepare("UPDATE stock SET status = 'Available' WHERE uid = ?");
                $stmt->bind_param("i", $stock_id);
                $stmt->execute();
                $stmt->close();

                echo json_encode(['status' => true]);
            } catch (mysqli_sql_exception $e) {
                echo json_encode(['status' => false, 'error' => 'Failed to delete stock. Please try again.']);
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
