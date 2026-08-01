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

header("Access-Control-Allow-Methods: DELETE, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

require_once "../../config/database.php";
require_once "../../models/Food.php";

try {
    if (
        $_SERVER["REQUEST_METHOD"] !== "DELETE" &&
        $_SERVER["REQUEST_METHOD"] !== "POST"
    ) {
        http_response_code(405);

        echo json_encode([
            "success" => false,
            "message" => "Only DELETE or POST requests are allowed."
        ]);

        exit();
    }

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $id = (int)($data["id"] ?? 0);

    if ($id <= 0) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "A valid food ID is required."
        ]);

        exit();
    }

    $database = new Database();
    $conn = $database->connect();

    $foodModel = new Food($conn);

    $foodModel->deleteFood($id);

    echo json_encode([
        "success" => true,
        "message" => "Food deleted successfully."
    ]);
} catch (PDOException $e) {
    http_response_code(500);

    $message = "Could not delete food.";

    if ($e->getCode() === "23000") {
        $message =
            "This food cannot be deleted because it is already used in an order.";
    }

    echo json_encode([
        "success" => false,
        "message" => $message
    ]);
} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}