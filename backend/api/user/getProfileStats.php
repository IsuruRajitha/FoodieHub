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

    $userId = (int)($_GET["user_id"] ?? 0);

    if ($userId <= 0) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "A valid user ID is required."
        ]);

        exit();
    }

    $database = new Database();
    $conn = $database->connect();

    $sql = "
        SELECT
            COUNT(*) AS total_orders,

            SUM(
                CASE
                    WHEN order_status = 'pending'
                    THEN 1
                    ELSE 0
                END
            ) AS pending_orders,

            SUM(
                CASE
                    WHEN order_status = 'preparing'
                    THEN 1
                    ELSE 0
                END
            ) AS preparing_orders,

            SUM(
                CASE
                    WHEN order_status = 'delivered'
                    THEN 1
                    ELSE 0
                END
            ) AS delivered_orders,

            SUM(
                CASE
                    WHEN order_status = 'cancelled'
                    THEN 1
                    ELSE 0
                END
            ) AS cancelled_orders,

            COALESCE(
                SUM(
                    CASE
                        WHEN order_status = 'delivered'
                        THEN total_amount
                        ELSE 0
                    END
                ),
                0
            ) AS total_spent

        FROM orders
        WHERE user_id = ?
    ";

    $stmt = $conn->prepare($sql);
    $stmt->execute([$userId]);

    $stats = $stmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "stats" => [
            "total_orders" =>
                (int)$stats["total_orders"],

            "pending_orders" =>
                (int)$stats["pending_orders"],

            "preparing_orders" =>
                (int)$stats["preparing_orders"],

            "delivered_orders" =>
                (int)$stats["delivered_orders"],

            "cancelled_orders" =>
                (int)$stats["cancelled_orders"],

            "total_spent" =>
                (float)$stats["total_spent"]
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" =>
            "Database error while loading profile statistics."
    ]);
} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}