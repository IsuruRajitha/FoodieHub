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

    $database = new Database();
    $conn = $database->connect();

    $orderModel = new Order($conn);

    $orders = $orderModel->getAllOrdersForAdmin();

    foreach ($orders as &$order) {
        $order["id"] = (int)$order["id"];
        $order["user_id"] = (int)$order["user_id"];

        $order["subtotal"] =
            (float)$order["subtotal"];

        $order["delivery_fee"] =
            (float)$order["delivery_fee"];

        $order["total_amount"] =
            (float)$order["total_amount"];

        $items =
            $orderModel->getOrderItemsForAdmin(
                $order["id"]
            );

        foreach ($items as &$item) {
            $item["id"] = (int)$item["id"];
            $item["order_id"] =
                (int)$item["order_id"];

            $item["food_id"] =
                $item["food_id"] !== null
                    ? (int)$item["food_id"]
                    : null;

            $item["unit_price"] =
                (float)$item["unit_price"];

            $item["quantity"] =
                (int)$item["quantity"];

            $item["line_total"] =
                (float)$item["line_total"];
        }

        unset($item);

        $order["items"] = $items;
    }

    unset($order);

    echo json_encode([
        "success" => true,
        "orders" => $orders
    ]);
} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" =>
            "Database error while loading orders."
    ]);
} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" =>
            $e->getMessage()
    ]);
}