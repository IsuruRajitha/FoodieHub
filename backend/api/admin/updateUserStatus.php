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

header("Access-Control-Allow-Methods: PUT, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

require_once "../../config/database.php";
require_once "../../models/User.php";

try {
    if ($_SERVER["REQUEST_METHOD"] !== "PUT") {
        http_response_code(405);

        echo json_encode([
            "success" => false,
            "message" => "Only PUT requests are allowed."
        ]);

        exit();
    }

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $userId = (int)($data["user_id"] ?? 0);
    $status = (int)($data["is_active"] ?? -1);

    if ($userId <= 0) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "A valid user ID is required."
        ]);

        exit();
    }

    if (!in_array($status, [0, 1], true)) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Invalid user status."
        ]);

        exit();
    }

    $database = new Database();
    $conn = $database->connect();

    $userModel = new User($conn);

    $user = $userModel->getUserById($userId);

    if (!$user) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "User not found."
        ]);

        exit();
    }

    if ($user["role"] === "admin") {
        http_response_code(403);

        echo json_encode([
            "success" => false,
            "message" => "Admin accounts cannot be deactivated."
        ]);

        exit();
    }

    $userModel->updateUserStatus(
        $userId,
        $status
    );

    echo json_encode([
        "success" => true,
        "message" => $status === 1
            ? "User activated successfully."
            : "User deactivated successfully.",
        "user_id" => $userId,
        "is_active" => $status
    ]);
} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Database error while updating user status."
    ]);
} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}