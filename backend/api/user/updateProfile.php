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

    if (!is_array($data)) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Invalid request data."
        ]);

        exit();
    }

    $userId = (int)($data["user_id"] ?? 0);
    $name = trim($data["name"] ?? "");
    $phone = trim($data["phone"] ?? "");

    if ($userId <= 0) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "A valid user ID is required."
        ]);

        exit();
    }

    if ($name === "") {
        http_response_code(422);

        echo json_encode([
            "success" => false,
            "message" => "Name is required."
        ]);

        exit();
    }

    if (strlen($name) < 2) {
        http_response_code(422);

        echo json_encode([
            "success" => false,
            "message" =>
                "Name must contain at least 2 characters."
        ]);

        exit();
    }

    if ($phone !== "" && strlen($phone) < 9) {
        http_response_code(422);

        echo json_encode([
            "success" => false,
            "message" =>
                "Please enter a valid phone number."
        ]);

        exit();
    }

    $database = new Database();
    $conn = $database->connect();

    $userModel = new User($conn);

    $existingUser =
        $userModel->getUserProfile($userId);

    if (!$existingUser) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "User not found."
        ]);

        exit();
    }

    if ((int)$existingUser["is_active"] !== 1) {
        http_response_code(403);

        echo json_encode([
            "success" => false,
            "message" =>
                "This account is currently deactivated."
        ]);

        exit();
    }

    $userModel->updateUserProfile(
        $userId,
        $name,
        $phone
    );

    $updatedUser =
        $userModel->getUserProfile($userId);

    $updatedUser["id"] =
        (int)$updatedUser["id"];

    $updatedUser["is_active"] =
        (int)$updatedUser["is_active"];

    echo json_encode([
        "success" => true,
        "message" =>
            "Profile updated successfully.",
        "user" => $updatedUser
    ]);
} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" =>
            "Database error while updating profile."
    ]);
} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}