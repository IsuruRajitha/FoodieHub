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

header("Access-Control-Allow-Methods: PUT, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

require_once "../../config/database.php";
require_once "../../models/Food.php";

try {
    if (
        $_SERVER["REQUEST_METHOD"] !== "PUT" &&
        $_SERVER["REQUEST_METHOD"] !== "POST"
    ) {
        http_response_code(405);

        echo json_encode([
            "success" => false,
            "message" => "Only PUT or POST requests are allowed."
        ]);

        exit();
    }

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $id = (int)($data["id"] ?? 0);
    $categoryId = (int)($data["category_id"] ?? 0);
    $name = trim($data["name"] ?? "");
    $description = trim($data["description"] ?? "");
    $prepTime = (int)($data["prep_time"] ?? 0);
    $price = (float)($data["price"] ?? 0);
    $imageUrl = trim($data["image_url"] ?? "");
    $isAvailable = (int)($data["is_available"] ?? 1);

    if (
        $id <= 0 ||
        $categoryId <= 0 ||
        $name === "" ||
        $description === "" ||
        $prepTime <= 0 ||
        $price <= 0 ||
        $imageUrl === ""
    ) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Please complete all food fields."
        ]);

        exit();
    }

    if (!filter_var($imageUrl, FILTER_VALIDATE_URL)) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Please enter a valid image URL."
        ]);

        exit();
    }

    $database = new Database();
    $conn = $database->connect();

    $foodModel = new Food($conn);

    $foodModel->updateFood(
        $id,
        $categoryId,
        $name,
        $description,
        $prepTime,
        $price,
        $imageUrl,
        $isAvailable
    );

    echo json_encode([
        "success" => true,
        "message" => "Food updated successfully."
    ]);
} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}