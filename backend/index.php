<?php

header("Content-Type: application/json");

echo json_encode([
    "success" => true,
    "message" => "FoodieHub Backend is running."
]);