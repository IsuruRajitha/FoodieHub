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

header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

require_once "../../config/database.php";
require_once "../../models/Order.php";

try {
    if ($_SERVER["REQUEST_METHOD"] !== "GET") {
        http_response_code(405);

        echo json_encode([
            "success" => false,
            "message" => "Only GET requests are allowed."
        ]);

        exit();
    }

    $userId = $_GET["user_id"] ?? null;

    if (!$userId || !is_numeric($userId)) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "A valid user ID is required."
        ]);

        exit();
    }

    $database = new Database();
    $conn = $database->connect();

    if (!$conn) {
        throw new Exception("Database connection failed.");
    }

    $orderModel = new Order($conn);

    $orders = $orderModel->getUserOrders($userId);

    foreach ($orders as &$order) {
        $order["items"] =
            $orderModel->getOrderItems($order["id"]);
    }

    unset($order);

    echo json_encode([
        "success" => true,
        "orders" => $orders
    ]);

} catch (Throwable $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}