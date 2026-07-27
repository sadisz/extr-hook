<?php

//INTERNAL API, DO NOT CALL DIRECTLY
if (!defined('__HOOK_AUTHX__')) {
    http_response_code(403);
    die('');
}

function init_db(mysqli $conn)
{
    $er_user = "DROP TABLE IF EXISTS user";
    $conn->query($er_user);

    $er_user = "DROP TABLE IF EXISTS user";
    $conn->query($er_user);

    $er_session = "DROP TABLE IF EXISTS session";
    $conn->query($er_session);

    $user = "
        CREATE TABLE IF NOT EXISTS user (
            sn INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            role VARCHAR(255),
            username VARCHAR(255),
            passwd VARCHAR(255) NOT NULL,
            last_login DATETIME NULL
        )
    ";

    $conn->query($user);

    $session = "
        CREATE TABLE IF NOT EXISTS session (
            sn INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            session_hash VARCHAR(255) NOT NULL,
            session_len VARCHAR(255) NOT NULL, 
            created_at DATETIME NOT NULL,
            expires_at DATETIME NOT NULL,
            user_ip VARCHAR(45) NOT NULL,
            user_browser VARCHAR(255) NOT NULL
        )
    ";
    $conn->query($session);

    $em_categories = "
        CREATE TABLE IF NOT EXISTS em_categories (
            uid INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            cat_type VARCHAR(16) NOT NULL,
            cat_name VARCHAR(255) NOT NULL, UNIQUE KEY (cat_type, cat_name),
            cat_amount BIGINT DEFAULT 0,
            cat_currency VARCHAR(64) NOT NULL,
            reg_date DATETIME NOT NULL
        )
    ";

    $conn->query($em_categories);

    $em_transactions = "
        CREATE TABLE IF NOT EXISTS em_transactions (
            uid INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            type VARCHAR(16) NOT NULL,
            title VARCHAR(255) NOT NULL,
            amount BIGINT DEFAULT 0,
            category VARCHAR(255) NOT NULL,
            category_id VARCHAR(255) NOT NULL,
            currency VARCHAR(64) NOT NULL,
            date DATETIME NOT NULL
        )
    ";

    $conn->query($em_transactions);

    $hook_customers = "
        CREATE TABLE IF NOT EXISTS customers (
            uid INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(64) NOT NULL,
            contact VARCHAR(128) NOT NULL,
            platform VARCHAR(64) NOT NULL,
            active BOOLEAN NOT NULL DEFAULT FALSE,
            note VARCHAR(256),
            token VARCHAR(48) NOT NULL UNIQUE,
            reg_date DATETIME NOT NULL
        )
    ";

    $conn->query($hook_customers);

    $products = "
    CREATE TABLE IF NOT EXISTS products (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        icon VARCHAR(255) NOT NULL,
        sid VARCHAR(64) NOT NULL UNIQUE,
        data JSON NOT NULL,
        prv_data JSON,
        reg_date DATETIME NOT NULL
    )
";

    $conn->query($products);

    $stock = "
    CREATE TABLE IF NOT EXISTS stock (
        uid INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        accid VARCHAR(64) NOT NULL,
        email VARCHAR(255) NOT NULL,
        pass VARCHAR(255),
        nm_on_acc VARCHAR(255),
        acc_country VARCHAR(255),
        phn_nb VARCHAR(50),
        status VARCHAR(50),
        acc_cr_date DATE,
        pm VARCHAR(50),
        payment_details VARCHAR(255),
        next_pay_date DATE NULL,
        pr_req INT DEFAULT 0,
        pw_req_by VARCHAR(64),
        last_pr DATETIME,
        reg_date DATETIME,

        UNIQUE KEY unique_accid_email (accid, email)
    )
";
    $conn->query($stock);
    $sells = "
        CREATE TABLE IF NOT EXISTS sells (
         uid INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
         accid VARCHAR(64) NOT NULL,
         stock_id INT NOT NULL,
         platform VARCHAR(255),
         price VARCHAR(255),
         sell_type VARCHAR(255),
         exp_date DATETIME,
         cs_token VARCHAR(255),
         reg_date DATETIME
        )
    ";
    $conn->query($sells);

    $sells_shared = "
        CREATE TABLE IF NOT EXISTS sells_shared (
         uid INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
         accid VARCHAR(64) NOT NULL,
         stock_id INT NOT NULL,
         reg_date DATETIME
        )
    ";
    $conn->query($sells_shared);

    $profiles = "
        CREATE TABLE IF NOT EXISTS profiles (
         uid INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
         accid VARCHAR(64) NOT NULL,
         stock_id INT NOT NULL,
         sells_id INT NOT NULL,
         cs_token VARCHAR(255),
         pname VARCHAR(255),
         pin VARCHAR(20),
         tv INT,
         status VARCHAR(16),
         platform VARCHAR(255),
         price INT,
         expire_date DATETIME NULL,
         reg_date DATETIME
        )
    ";

    $conn->query($profiles);

    $bk_token = "
        CREATE TABLE IF NOT EXISTS bk_token (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            id_token TEXT NOT NULL,
            token_type VARCHAR(50) NOT NULL,
            token_expires DATETIME NOT NULL,
            refresh_token TEXT NOT NULL,
            refresh_token_expires DATETIME NOT NULL
        )
    ";

    $conn->query($bk_token);


    $bkash_cred = "
        CREATE TABLE IF NOT EXISTS bk_cred (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(256) NOT NULL,
            password VARCHAR(256) NOT NULL,
            app_key VARCHAR(512) NOT NULL,
            app_secret VARCHAR(512) NOT NULL
        )
    ";

    $conn->query($bkash_cred);


    $orders = "
        CREATE TABLE IF NOT EXISTS orders (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            cs_token VARCHAR(255),
            accid VARCHAR(50),
            type VARCHAR(50) NOT NULL,
            date DATETIME NOT NULL,
            status VARCHAR(50) NOT NULL,
            order_data TEXT NOT NULL,
            order_cdata TEXT NOT NULL,
            total_items INT NOT NULL,
            total_amount INT NOT NULL,
            paid_amount INT,
            bk_pmid VARCHAR(256) NOT NULL,
            trx_id VARCHAR(256),
            cs_msisdn VARCHAR(256),
            pm_status VARCHAR(256) NOT NULL,
            invoice_id VARCHAR(256) ,
            duration INT NOT NULL
        )
    ";

    $conn->query($orders);

    $panel = "
        CREATE TABLE IF NOT EXISTS panel (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            link VARCHAR(255),
            op1 VARCHAR(255),
            op2 VARCHAR(255),
            op3 VARCHAR(255),
            op4 VARCHAR(255),
            op5 VARCHAR(255)
        )
    ";

    $conn->query($panel);


}
