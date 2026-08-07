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
    if ($_SERVER["REQUEST_METHOD"] !== "POST") {
        http_response_code(405);

        echo json_encode([
            "success" => false,
            "message" => "Only POST requests are allowed."
        ]);

        exit();
    }

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    if (!$data) {
        throw new Exception("Invalid request data.");
    }

    $user = $data["user"] ?? null;
    $customer = $data["customer"] ?? null;
    $address = $data["address"] ?? null;
    $items = $data["items"] ?? [];
    $paymentMethod = $data["paymentMethod"] ?? "";
    $subtotal = $data["subtotal"] ?? 0;
    $deliveryFee = $data["deliveryFee"] ?? 0;
    $total = $data["total"] ?? 0;

    if (
        !$user ||
        !$customer ||
        !$address ||
        empty($items)
    ) {
        throw new Exception("Incomplete order data.");
    }

    if (empty($user["id"])) {
        throw new Exception("User ID is missing.");
    }

    if (empty($customer["name"])) {
        throw new Exception("Customer name is required.");
    }

    if (empty($customer["email"])) {
        throw new Exception("Customer email is required.");
    }

    if (empty($customer["phone"])) {
        throw new Exception("Customer phone number is required.");
    }

    if (empty($address["street"]) || empty($address["city"])) {
        throw new Exception("Delivery address is incomplete.");
    }

    if (!in_array($paymentMethod, ["cash", "card"], true)) {
        throw new Exception("Invalid payment method.");
    }

    if ($paymentMethod === "cash") {
        $paymentMethod = "cash_on_delivery";
    }

    $database = new Database();
    $conn = $database->connect();

    if (!$conn) {
        throw new Exception("Database connection failed.");
    }

    $orderModel = new Order($conn);

    $conn->beginTransaction();

    $orderNumber =
        "FH-" .
        date("YmdHis") .
        "-" .
        random_int(1000, 9999);

    $deliveryAddress =
        trim($address["street"]) .
        ", " .
        trim($address["city"]);

    $orderData = [
        "order_number" => $orderNumber,
        "user_id" => $user["id"],
        "customer_name" => trim($customer["name"]),
        "customer_email" => trim($customer["email"]),
        "customer_phone" => trim($customer["phone"]),
        "delivery_address" => $deliveryAddress,
        "payment_method" => $paymentMethod,
        "subtotal" => $subtotal,
        "delivery_fee" => $deliveryFee,
        "total_amount" => $total,
        "notes" => null
    ];

    $orderId = $orderModel->createOrder($orderData);

    if (!$orderId) {
        throw new Exception("Could not create the order.");
    }

    foreach ($items as $item) {
        if (
            empty($item["id"]) ||
            empty($item["name"]) ||
            !isset($item["price"]) ||
            empty($item["quantity"])
        ) {
            throw new Exception("Invalid food item data.");
        }

        $unitPrice = (float) $item["price"];
        $quantity = (int) $item["quantity"];
        $lineTotal = $unitPrice * $quantity;

        $itemSaved = $orderModel->addOrderItem(
            $orderId,
            [
                "food_id" => $item["id"],
                "food_name" => $item["name"],
                "unit_price" => $unitPrice,
                "quantity" => $quantity,
                "line_total" => $lineTotal
            ]
        );

        if (!$itemSaved) {
            throw new Exception(
                "Could not save order item: " . $item["name"]
            );
        }
    }

    $conn->commit();

    http_response_code(201);

    echo json_encode([
        "success" => true,
        "message" => "Order placed successfully.",
        "order" => [
            "id" => (int) $orderId,
            "orderNumber" => $orderNumber,
            "status" => "Preparing",
            "subtotal" => (float) $subtotal,
            "deliveryFee" => (float) $deliveryFee,
            "total" => (float) $total
        ]
    ]);

} catch (Throwable $e) {
    if (
        isset($conn) &&
        $conn instanceof PDO &&
        $conn->inTransaction()
    ) {
        $conn->rollBack();
    }

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}