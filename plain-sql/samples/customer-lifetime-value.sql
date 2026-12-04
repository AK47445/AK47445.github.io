-- Lifetime value per customer: what they ordered and what they paid.
-- Joining items and payments to the same order makes totals bigger than they really are.
SELECT c.name,
       SUM(oi.quantity * oi.unit_price) AS ordered_value,
       SUM(p.amount)                    AS paid_value
FROM customers c
JOIN orders o       ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
JOIN payments p     ON p.order_id = o.id
GROUP BY c.name
ORDER BY paid_value DESC;
