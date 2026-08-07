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

header("Access-Control-Allow-Methods: DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

require_once "../../config/database.php";
require_once "../../models/User.php";

try {
    if ($_SERVER["REQUEST_METHOD"] !== "DELETE") {
        http_response_code(405);

        echo json_encode([
            "success" => false,
            "message" => "Only DELETE requests are allowed."
        ]);

        exit();
    }

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    if (!is_array($data)) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Invalid request data."
        ]);

        exit();
    }

    $userId = (int)($data["user_id"] ?? 0);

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
            "message" => "Admin accounts cannot be deleted."
        ]);

        exit();
    }

    if ($userModel->userHasOrders($userId)) {
        http_response_code(409);

        echo json_encode([
            "success" => false,
            "message" =>
                "This user has placed orders and cannot be deleted. Deactivate the account instead."
        ]);

        exit();
    }

    $deleted = $userModel->deleteUser($userId);

    if (!$deleted) {
        throw new Exception("Could not delete the user.");
    }

    echo json_encode([
        "success" => true,
        "message" => "User deleted successfully.",
        "user_id" => $userId
    ]);
} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" =>
            "Database error while deleting the user."
    ]);
} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}