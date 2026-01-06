import psycopg2

conn = psycopg2.connect(
    dbname="islamic_finance",
    user="postgres",
    password="",
    host="localhost"
)

cur = conn.cursor()
cur.execute("SELECT full_name, email FROM Customers LIMIT 5;")
rows = cur.fetchall()

print("Customer Records:")
for row in rows:
    print(row)

cur.close()
conn.close()
