-- Every customer, with how many shipped orders they have (zero if none).
-- The LEFT JOIN is supposed to keep customers with no orders. Does it?
SELECT c.name,
       c.region,
       COUNT(o.id) AS shipped_orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'shipped' OR o.status = 'delivered' AND c.region = 'West'
GROUP BY c.name, c.region
ORDER BY shipped_orders DESC;
