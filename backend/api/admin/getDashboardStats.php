<?php

header("Content-Type: application/json");

$allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174"
];

$origin = $_SERVER["HTTP_ORIGIN"] ?? "";

if (in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: $origin");
}

header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

require_once "../../config/database.php";

try {
    if ($_SERVER["REQUEST_METHOD"] !== "GET") {
        http_response_code(405);

        echo json_encode([
            "success" => false,
            "message" => "Only GET requests are allowed."
        ]);

        exit();
    }

    $database = new Database();
    $conn = $database->connect();

    $totalUsersQuery = "
        SELECT COUNT(*) AS total
        FROM users
        WHERE role = 'customer'
    ";

    $totalFoodsQuery = "
        SELECT COUNT(*) AS total
        FROM foods
    ";

    $availableFoodsQuery = "
        SELECT COUNT(*) AS total
        FROM foods
        WHERE is_available = 1
    ";

    $totalOrdersQuery = "
        SELECT COUNT(*) AS total
        FROM orders
    ";

    $pendingOrdersQuery = "
        SELECT COUNT(*) AS total
        FROM orders
        WHERE order_status = 'pending'
    ";

    $preparingOrdersQuery = "
        SELECT COUNT(*) AS total
        FROM orders
        WHERE order_status = 'preparing'
    ";

    $deliveredOrdersQuery = "
        SELECT COUNT(*) AS total
        FROM orders
        WHERE order_status = 'delivered'
    ";

    $revenueQuery = "
        SELECT COALESCE(SUM(total_amount), 0) AS total
        FROM orders
        WHERE order_status = 'delivered'
    ";

    $todayOrdersQuery = "
        SELECT COUNT(*) AS total
        FROM orders
        WHERE DATE(created_at) = CURDATE()
    ";

    $todayRevenueQuery = "
        SELECT COALESCE(SUM(total_amount), 0) AS total
        FROM orders
        WHERE
            order_status = 'delivered'
            AND DATE(created_at) = CURDATE()
    ";

    $totalUsers = $conn
        ->query($totalUsersQuery)
        ->fetch(PDO::FETCH_ASSOC);

    $totalFoods = $conn
        ->query($totalFoodsQuery)
        ->fetch(PDO::FETCH_ASSOC);

    $availableFoods = $conn
        ->query($availableFoodsQuery)
        ->fetch(PDO::FETCH_ASSOC);

    $totalOrders = $conn
        ->query($totalOrdersQuery)
        ->fetch(PDO::FETCH_ASSOC);

    $pendingOrders = $conn
        ->query($pendingOrdersQuery)
        ->fetch(PDO::FETCH_ASSOC);

    $preparingOrders = $conn
        ->query($preparingOrdersQuery)
        ->fetch(PDO::FETCH_ASSOC);

    $deliveredOrders = $conn
        ->query($deliveredOrdersQuery)
        ->fetch(PDO::FETCH_ASSOC);

    $totalRevenue = $conn
        ->query($revenueQuery)
        ->fetch(PDO::FETCH_ASSOC);

    $todayOrders = $conn
        ->query($todayOrdersQuery)
        ->fetch(PDO::FETCH_ASSOC);

    $todayRevenue = $conn
        ->query($todayRevenueQuery)
        ->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "stats" => [
            "total_users" =>
                (int)$totalUsers["total"],

            "total_foods" =>
                (int)$totalFoods["total"],

            "available_foods" =>
                (int)$availableFoods["total"],

            "total_orders" =>
                (int)$totalOrders["total"],

            "pending_orders" =>
                (int)$pendingOrders["total"],

            "preparing_orders" =>
                (int)$preparingOrders["total"],

            "delivered_orders" =>
                (int)$deliveredOrders["total"],

            "total_revenue" =>
                (float)$totalRevenue["total"],

            "today_orders" =>
                (int)$todayOrders["total"],

            "today_revenue" =>
                (float)$todayRevenue["total"]
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" =>
            "Database error while loading dashboard statistics."
    ]);
} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}