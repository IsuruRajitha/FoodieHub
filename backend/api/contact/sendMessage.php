<?php

header("Content-Type: application/json");

$origin = $_SERVER["HTTP_ORIGIN"] ?? "";

// Allow localhost React/Vite ports such as 5173, 5174, 5175, etc.
if (preg_match('/^http:\/\/localhost:\d+$/', $origin)) {
    header("Access-Control-Allow-Origin: " . $origin);
}

header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Only POST requests are allowed."
    ]);

    exit();
}

require_once "../../config/database.php";
require_once "../../models/ContactMessage.php";

$data = json_decode(
    file_get_contents("php://input"),
    true
);

$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$phone = trim($data["phone"] ?? "");
$subject = trim($data["subject"] ?? "");
$message = trim($data["message"] ?? "");

if (
    $name === "" ||
    $email === "" ||
    $subject === "" ||
    $message === ""
) {
    http_response_code(422);

    echo json_encode([
        "success" => false,
        "message" => "Please complete all required fields."
    ]);

    exit();
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);

    echo json_encode([
        "success" => false,
        "message" => "Please enter a valid email address."
    ]);

    exit();
}

if (strlen($message) < 10) {
    http_response_code(422);

    echo json_encode([
        "success" => false,
        "message" => "Message must contain at least 10 characters."
    ]);

    exit();
}

try {
    $database = new Database();
    $db = $database->connect();

    $contactMessage = new ContactMessage($db);

    $created = $contactMessage->createMessage(
        $name,
        $email,
        $phone,
        $subject,
        $message
    );

    if (!$created) {
        throw new Exception(
            "Could not save the message."
        );
    }

    http_response_code(201);

    echo json_encode([
        "success" => true,
        "message" => "Your message was sent successfully."
    ]);

} catch (Throwable $error) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Server error. Please try again."
    ]);
}