-- A small project with mistakes in it, so you can see what Upstream warns about.

-- sources
shop.orders: id, customer_id, total, status, created_at
shop.customers: id, name, email, region

-- model: stg_orders
select id as order_id, customer_id, total, status, created_at from shop.orders

-- model: stg_customers
select id as customer_id, name, email, region from shop.customers

-- model: customer_orders
-- "customer_id" is in both tables, so this is ambiguous
select customer_id, name, sum(total) as revenue
from stg_orders o
join stg_customers c on c.customer_id = o.customer_id
group by 1, 2

-- model: region_report
-- refers to a column that doesn't exist (it's called revenue, not total_revenue)
select c.region, sum(co.total_revenue) as revenue
from customer_orders co
join stg_customers c on c.customer_id = co.customer_id
group by 1

-- model: loop_a
select * from loop_b

-- model: loop_b
select * from loop_a
