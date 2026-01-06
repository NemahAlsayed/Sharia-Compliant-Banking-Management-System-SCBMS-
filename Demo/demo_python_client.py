import psycopg2

conn = psycopg2.connect(
    dbname="islamic_finance",
    user="postgres",
    password="Nemah",
    host="127.0.0.1",
    port=5432
)

cur = conn.cursor()
cur.execute('SET search_path TO islamic_finance, public;')
cur.execute('SELECT full_name, email FROM customers LIMIT 5;')
rows = cur.fetchall()

print("Customer Records:")
for row in rows:
    print(row)

cur.close()
conn.close()
