<?php

class User
{
    private $conn;

    public function __construct($database)
    {
        $this->conn = $database;
    }

    public function emailExists($email)
    {
        $sql = "
            SELECT id
            FROM users
            WHERE email = ?
            LIMIT 1
        ";

        $stmt = $this->conn->prepare($sql);
        $stmt->execute([$email]);

        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function register($name, $email, $phone, $passwordHash)
    {
        $sql = "
            INSERT INTO users
            (
                name,
                email,
                phone,
                password_hash
            )
            VALUES (?, ?, ?, ?)
        ";

        $stmt = $this->conn->prepare($sql);

        return $stmt->execute([
            $name,
            $email,
            $phone,
            $passwordHash
        ]);
    }

    public function findByEmail($email)
{
    $sql = "
        SELECT
            id,
            name,
            email,
            phone,
            password_hash,
            role,
            is_active
        FROM users
        WHERE email = ?
        LIMIT 1
    ";

    $stmt = $this->conn->prepare($sql);
    $stmt->execute([$email]);

    return $stmt->fetch(PDO::FETCH_ASSOC);
}

public function getAllUsersForAdmin()
{
    $sql = "
        SELECT
            id,
            name,
            email,
            phone,
            role,
            is_active,
            created_at
        FROM users
        ORDER BY created_at DESC
    ";

    $stmt = $this->conn->prepare($sql);
    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

public function getUserById($id)
{
    $sql = "
        SELECT
            id,
            name,
            email,
            phone,
            role,
            is_active,
            created_at
        FROM users
        WHERE id = ?
        LIMIT 1
    ";

    $stmt = $this->conn->prepare($sql);
    $stmt->execute([$id]);

    return $stmt->fetch(PDO::FETCH_ASSOC);
}

public function deleteUser($id)
{
    $sql = "
        DELETE FROM users
        WHERE id = ?
    ";

    $stmt = $this->conn->prepare($sql);

    return $stmt->execute([$id]);
}

public function updateUserStatus($id, $status)
{
    $sql = "
        UPDATE users
        SET
            is_active = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    ";

    $stmt = $this->conn->prepare($sql);

    return $stmt->execute([
        $status,
        $id
    ]);
}

public function userHasOrders($userId)
{
    $sql = "
        SELECT COUNT(*) AS total
        FROM orders
        WHERE user_id = ?
    ";

    $stmt = $this->conn->prepare($sql);
    $stmt->execute([$userId]);

    $result = $stmt->fetch(PDO::FETCH_ASSOC);

    return (int)$result["total"] > 0;
}
public function getUserProfile($userId)
{
    $sql = "
        SELECT
            id,
            name,
            email,
            phone,
            role,
            is_active,
            created_at,
            updated_at
        FROM users
        WHERE id = ?
        LIMIT 1
    ";

    $stmt = $this->conn->prepare($sql);
    $stmt->execute([$userId]);

    return $stmt->fetch(PDO::FETCH_ASSOC);
}

public function updateUserProfile(
    $userId,
    $name,
    $phone
) {
    $sql = "
        UPDATE users
        SET
            name = ?,
            phone = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    ";

    $stmt = $this->conn->prepare($sql);

    return $stmt->execute([
        $name,
        $phone,
        $userId
    ]);
}

public function verifyPassword($userId)
{
    $sql = "
        SELECT password_hash
        FROM users
        WHERE id = ?
        LIMIT 1
    ";

    $stmt = $this->conn->prepare($sql);
    $stmt->execute([$userId]);

    return $stmt->fetch(PDO::FETCH_ASSOC);
}

public function updatePassword($userId, $passwordHash)
{
    $sql = "
        UPDATE users
        SET
            password_hash = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    ";

    $stmt = $this->conn->prepare($sql);

    return $stmt->execute([
        $passwordHash,
        $userId
    ]);
}
}