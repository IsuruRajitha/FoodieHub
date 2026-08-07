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
require_once "../../models/ContactMessage.php";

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

    $messageId = (int)($data["message_id"] ?? 0);

    if ($messageId <= 0) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Invalid message ID."
        ]);

        exit();
    }

    $database = new Database();
    $conn = $database->connect();

    $messageModel = new ContactMessage($conn);

    $message = $messageModel->getMessageById($messageId);

    if (!$message) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Message not found."
        ]);

        exit();
    }

    $messageModel->deleteMessage($messageId);

    echo json_encode([
        "success" => true,
        "message" => "Message deleted successfully."
    ]);

} catch (Exception $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}