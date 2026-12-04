-- Monthly revenue with a running total for the year.
-- A clean query: Plain SQL should have nothing to complain about.
WITH monthly AS (
    SELECT strftime('%Y-%m', o.order_date) AS month,
           COUNT(DISTINCT o.id)            AS orders,
           SUM(oi.quantity * oi.unit_price) AS revenue
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    WHERE o.status IN ('shipped', 'delivered')
    GROUP BY strftime('%Y-%m', o.order_date)
)
SELECT month,
       orders,
       ROUND(revenue, 2) AS revenue,
       ROUND(SUM(revenue) OVER (ORDER BY month), 2) AS running_total
FROM monthly
ORDER BY month;
