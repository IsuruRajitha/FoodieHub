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

header(
    "Access-Control-Allow-Methods: PUT, OPTIONS"
);

header(
    "Access-Control-Allow-Headers: Content-Type"
);

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

require_once "../../config/database.php";
require_once "../../models/Order.php";

try {
    if ($_SERVER["REQUEST_METHOD"] !== "PUT") {
        http_response_code(405);

        echo json_encode([
            "success" => false,
            "message" =>
                "Only PUT requests are allowed."
        ]);

        exit();
    }

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $orderId = (int)($data["order_id"] ?? 0);

    $orderStatus = trim(
        $data["order_status"] ?? ""
    );

    $allowedStatuses = [
        "pending",
        "confirmed",
        "preparing",
        "out_for_delivery",
        "delivered",
        "cancelled"
    ];

    if ($orderId <= 0) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" =>
                "A valid order ID is required."
        ]);

        exit();
    }

    if (
        !in_array(
            $orderStatus,
            $allowedStatuses,
            true
        )
    ) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" =>
                "Invalid order status."
        ]);

        exit();
    }

    $database = new Database();
    $conn = $database->connect();

    $orderModel = new Order($conn);

    $orderModel->updateOrderStatus(
        $orderId,
        $orderStatus
    );

    echo json_encode([
        "success" => true,
        "message" =>
            "Order status updated successfully.",
        "order_id" => $orderId,
        "order_status" => $orderStatus
    ]);
} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" =>
            "Database error while updating order status."
    ]);
} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}