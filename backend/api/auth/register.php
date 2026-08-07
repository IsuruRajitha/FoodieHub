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

    $name = trim($data["name"] ?? "");
    $email = trim($data["email"] ?? "");
    $phone = trim($data["phone"] ?? "");
    $password = $data["password"] ?? "";

    if (
        $name === "" ||
        $email === "" ||
        $password === ""
    ) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" =>
                "Name, email and password are required."
        ]);

        exit();
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Please enter a valid email address."
        ]);

        exit();
    }

    if (strlen($password) < 6) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" =>
                "Password must contain at least 6 characters."
        ]);

        exit();
    }

    $database = new Database();
    $conn = $database->connect();

    $userModel = new User($conn);

    if ($userModel->emailExists($email)) {
        http_response_code(409);

        echo json_encode([
            "success" => false,
            "message" => "This email is already registered."
        ]);

        exit();
    }

    $passwordHash = password_hash(
        $password,
        PASSWORD_DEFAULT
    );

    $registered = $userModel->register(
        $name,
        $email,
        $phone,
        $passwordHash
    );

    if (!$registered) {
        throw new Exception("User registration failed.");
    }

    http_response_code(201);

    echo json_encode([
        "success" => true,
        "message" => "Registration completed successfully."
    ]);
} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}