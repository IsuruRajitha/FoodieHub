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

    $currentPassword =
        $data["current_password"] ?? "";

    $newPassword =
        $data["new_password"] ?? "";

    $confirmPassword =
        $data["confirm_password"] ?? "";

    if ($userId <= 0) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" =>
                "A valid user ID is required."
        ]);

        exit();
    }

    if (
        $currentPassword === "" ||
        $newPassword === "" ||
        $confirmPassword === ""
    ) {
        http_response_code(422);

        echo json_encode([
            "success" => false,
            "message" =>
                "All password fields are required."
        ]);

        exit();
    }

    if (strlen($newPassword) < 6) {
        http_response_code(422);

        echo json_encode([
            "success" => false,
            "message" =>
                "New password must contain at least 6 characters."
        ]);

        exit();
    }

    if ($newPassword !== $confirmPassword) {
        http_response_code(422);

        echo json_encode([
            "success" => false,
            "message" =>
                "New password and confirmation do not match."
        ]);

        exit();
    }

    if ($currentPassword === $newPassword) {
        http_response_code(422);

        echo json_encode([
            "success" => false,
            "message" =>
                "New password must be different from the current password."
        ]);

        exit();
    }

    $database = new Database();
    $conn = $database->connect();

    $userModel = new User($conn);

    $profile =
        $userModel->getUserProfile(
            $userId
        );

    if (!$profile) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "User not found."
        ]);

        exit();
    }

    if ((int)$profile["is_active"] !== 1) {
        http_response_code(403);

        echo json_encode([
            "success" => false,
            "message" =>
                "This account is currently deactivated."
        ]);

        exit();
    }

    $passwordData =
        $userModel->verifyPassword(
            $userId
        );

    if (
        !$passwordData ||
        !password_verify(
            $currentPassword,
            $passwordData["password_hash"]
        )
    ) {
        http_response_code(401);

        echo json_encode([
            "success" => false,
            "message" =>
                "Current password is incorrect."
        ]);

        exit();
    }

    $newPasswordHash =
        password_hash(
            $newPassword,
            PASSWORD_DEFAULT
        );

    $updated =
        $userModel->updatePassword(
            $userId,
            $newPasswordHash
        );

    if (!$updated) {
        throw new Exception(
            "Could not update the password."
        );
    }

    echo json_encode([
        "success" => true,
        "message" =>
            "Password changed successfully."
    ]);
} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" =>
            "Database error while changing password."
    ]);
} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}