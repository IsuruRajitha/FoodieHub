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
require_once "../../models/User.php";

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

    if (!is_array($data)) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Invalid request data."
        ]);

        exit();
    }

    $email = trim($data["email"] ?? "");
    $password = $data["password"] ?? "";

    if ($email === "" || $password === "") {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" =>
                "Email and password are required."
        ]);

        exit();
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" =>
                "Please enter a valid email address."
        ]);

        exit();
    }

    $database = new Database();
    $conn = $database->connect();

    $userModel = new User($conn);

    $user = $userModel->findByEmail($email);

    if (!$user) {
        http_response_code(401);

        echo json_encode([
            "success" => false,
            "message" =>
                "No account was found with this email."
        ]);

        exit();
    }

    if (
        !password_verify(
            $password,
            $user["password_hash"]
        )
    ) {
        http_response_code(401);

        echo json_encode([
            "success" => false,
            "message" => "Incorrect password."
        ]);

        exit();
    }

    if ((int)$user["is_active"] !== 1) {
        http_response_code(403);

        echo json_encode([
            "success" => false,
            "message" =>
                "Your account has been deactivated. Please contact the administrator."
        ]);

        exit();
    }

    unset($user["password_hash"]);

    $user["id"] = (int)$user["id"];
    $user["is_active"] = (int)$user["is_active"];

    http_response_code(200);

    echo json_encode([
        "success" => true,
        "message" => "Login successful.",
        "user" => $user
    ]);
} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" =>
            "Database error while logging in."
    ]);
} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}