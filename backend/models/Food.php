<?php

class Food
{
    private $conn;

    public function __construct($database)
    {
        $this->conn = $database;
    }

    public function getAllFoods()
    {
        $sql = "
    SELECT
        foods.id,
        foods.name,
        foods.description,
        foods.prep_time,
        foods.price,
        foods.image_url,
        foods.is_available,
        categories.name AS category
    FROM foods
    INNER JOIN categories
        ON foods.category_id = categories.id
    WHERE foods.is_available = 1
    ORDER BY foods.name
";

        $stmt = $this->conn->prepare($sql);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getAllFoodsForAdmin()
{
    $sql = "
        SELECT
            foods.id,
            foods.category_id,
            foods.name,
            foods.description,
            foods.prep_time,
            foods.price,
            foods.image_url,
            foods.is_available,
            foods.created_at,
            foods.updated_at,
            categories.name AS category
        FROM foods
        INNER JOIN categories
            ON foods.category_id = categories.id
        ORDER BY foods.id DESC
    ";

    $stmt = $this->conn->prepare($sql);
    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

public function createFood(
    $categoryId,
    $name,
    $description,
    $prepTime,
    $price,
    $imageUrl,
    $isAvailable
) {
    $sql = "
        INSERT INTO foods (
            category_id,
            name,
            description,
            prep_time,
            price,
            image_url,
            is_available
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ";

    $stmt = $this->conn->prepare($sql);

    $stmt->execute([
        $categoryId,
        $name,
        $description,
        $prepTime,
        $price,
        $imageUrl,
        $isAvailable
    ]);

    return $this->conn->lastInsertId();
}
public function updateFood(
    $id,
    $categoryId,
    $name,
    $description,
    $prepTime,
    $price,
    $imageUrl,
    $isAvailable
) {
    $sql = "
        UPDATE foods
        SET
            category_id = ?,
            name = ?,
            description = ?,
            prep_time = ?,
            price = ?,
            image_url = ?,
            is_available = ?
        WHERE id = ?
    ";

    $stmt = $this->conn->prepare($sql);

    return $stmt->execute([
        $categoryId,
        $name,
        $description,
        $prepTime,
        $price,
        $imageUrl,
        $isAvailable,
        $id
    ]);
}

public function deleteFood($id)
{
    $sql = "DELETE FROM foods WHERE id = ?";

    $stmt = $this->conn->prepare($sql);

    return $stmt->execute([$id]);
}
}