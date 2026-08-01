<?php

class ContactMessage
{
    private $conn;

    public function __construct($database)
    {
        $this->conn = $database;
    }

    public function getAllMessagesForAdmin()
    {
        $sql = "
            SELECT
                id,
                name,
                email,
                phone,
                subject,
                message,
                status,
                created_at,
                updated_at
            FROM contact_messages
            ORDER BY created_at DESC
        ";

        $stmt = $this->conn->prepare($sql);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getMessageById($messageId)
    {
        $sql = "
            SELECT
                id,
                name,
                email,
                phone,
                subject,
                message,
                status,
                created_at,
                updated_at
            FROM contact_messages
            WHERE id = ?
            LIMIT 1
        ";

        $stmt = $this->conn->prepare($sql);
        $stmt->execute([$messageId]);

        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function updateMessageStatus(
        $messageId,
        $status
    ) {
        $sql = "
            UPDATE contact_messages
            SET
                status = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ";

        $stmt = $this->conn->prepare($sql);

        return $stmt->execute([
            $status,
            $messageId
        ]);
    }

    public function deleteMessage($messageId)
    {
        $sql = "
            DELETE FROM contact_messages
            WHERE id = ?
        ";

        $stmt = $this->conn->prepare($sql);

        return $stmt->execute([
            $messageId
        ]);
    }

    public function createMessage(
    $name,
    $email,
    $phone,
    $subject,
    $message
) {
    $sql = "
        INSERT INTO contact_messages
        (
            name,
            email,
            phone,
            subject,
            message,
            status
        )
        VALUES
        (
            :name,
            :email,
            :phone,
            :subject,
            :message,
            'new'
        )
    ";

    $statement = $this->conn->prepare($sql);

    $statement->bindValue(
        ":name",
        $name
    );

    $statement->bindValue(
        ":email",
        $email
    );

    $statement->bindValue(
        ":phone",
        $phone !== "" ? $phone : null
    );

    $statement->bindValue(
        ":subject",
        $subject
    );

    $statement->bindValue(
        ":message",
        $message
    );

    return $statement->execute();
}
}