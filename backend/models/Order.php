<?php

class Order
{
    private $conn;

    public function __construct($database)
    {
        $this->conn = $database;
    }

    public function createOrder($orderData)
    {
        $sql = "
            INSERT INTO orders
            (
                order_number,
                user_id,
                customer_name,
                customer_email,
                customer_phone,
                delivery_address,
                payment_method,
                subtotal,
                delivery_fee,
                total_amount,
                notes
            )
            VALUES
            (
                :order_number,
                :user_id,
                :customer_name,
                :customer_email,
                :customer_phone,
                :delivery_address,
                :payment_method,
                :subtotal,
                :delivery_fee,
                :total_amount,
                :notes
            )
        ";

        $stmt = $this->conn->prepare($sql);

        $stmt->execute([
            ":order_number" => $orderData["order_number"],
            ":user_id" => $orderData["user_id"],
            ":customer_name" => $orderData["customer_name"],
            ":customer_email" => $orderData["customer_email"],
            ":customer_phone" => $orderData["customer_phone"],
            ":delivery_address" => $orderData["delivery_address"],
            ":payment_method" => $orderData["payment_method"],
            ":subtotal" => $orderData["subtotal"],
            ":delivery_fee" => $orderData["delivery_fee"],
            ":total_amount" => $orderData["total_amount"],
            ":notes" => $orderData["notes"] ?? null
        ]);

        return $this->conn->lastInsertId();
    }

    public function addOrderItem($orderId, $item)
    {
        $sql = "
            INSERT INTO order_items
            (
                order_id,
                food_id,
                food_name,
                unit_price,
                quantity,
                line_total
            )
            VALUES
            (
                :order_id,
                :food_id,
                :food_name,
                :unit_price,
                :quantity,
                :line_total
            )
        ";

        $stmt = $this->conn->prepare($sql);

        return $stmt->execute([
            ":order_id" => $orderId,
            ":food_id" => $item["food_id"],
            ":food_name" => $item["food_name"],
            ":unit_price" => $item["unit_price"],
            ":quantity" => $item["quantity"],
            ":line_total" => $item["line_total"]
        ]);
    }

    public function getUserOrders($userId)
    {
        $sql = "
            SELECT
                id,
                order_number,
                customer_name,
                customer_email,
                customer_phone,
                delivery_address,
                payment_method,
                payment_status,
                order_status,
                subtotal,
                delivery_fee,
                total_amount,
                notes,
                created_at
            FROM orders
            WHERE user_id = ?
            ORDER BY created_at DESC
        ";

        $stmt = $this->conn->prepare($sql);
        $stmt->execute([$userId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getOrderItems($orderId)
{
    $sql = "
        SELECT
            oi.id,
            oi.order_id,
            oi.food_id,
            oi.food_name,
            oi.unit_price,
            oi.quantity,
            oi.line_total,
            oi.created_at,

            f.image_url AS image

        FROM order_items oi

        LEFT JOIN foods f
        ON oi.food_id = f.id

        WHERE oi.order_id = ?

        ORDER BY oi.id ASC
    ";

    $stmt = $this->conn->prepare($sql);

    $stmt->execute([$orderId]);

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}   

public function getAllOrdersForAdmin()
{
    $sql = "
        SELECT
            id,
            order_number,
            user_id,
            customer_name,
            customer_email,
            customer_phone,
            delivery_address,
            payment_method,
            payment_status,
            order_status,
            subtotal,
            delivery_fee,
            total_amount,
            notes,
            created_at,
            updated_at
        FROM orders
        ORDER BY created_at DESC
    ";

    $stmt = $this->conn->prepare($sql);
    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}


public function getOrderItemsForAdmin($orderId)
{
    $sql = "
        SELECT
            oi.id,
            oi.order_id,
            oi.food_id,
            oi.food_name,
            oi.unit_price,
            oi.quantity,
            oi.line_total,
            oi.created_at,
            f.image_url
        FROM order_items oi
        LEFT JOIN foods f
            ON oi.food_id = f.id
        WHERE oi.order_id = ?
        ORDER BY oi.id ASC
    ";

    $stmt = $this->conn->prepare($sql);
    $stmt->execute([$orderId]);

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}
public function updateOrderStatus(
    $orderId,
    $orderStatus
) {
    $sql = "
        UPDATE orders
        SET
            order_status = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    ";

    $stmt = $this->conn->prepare($sql);

    $stmt->execute([
        $orderStatus,
        $orderId
    ]);

    return $stmt->rowCount();
}
}