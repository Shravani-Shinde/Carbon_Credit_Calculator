import sqlite3
import hashlib
from datetime import datetime, timedelta
import random

DB_PATH = 'carbon.db'

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def init_db():
    conn = get_db()
    c = conn.cursor()

    c.executescript('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'general',
            organization TEXT,
            department TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            is_active INTEGER DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS emission_factors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT NOT NULL,
            subcategory TEXT NOT NULL,
            activity TEXT NOT NULL,
            factor REAL NOT NULL,
            unit TEXT NOT NULL,
            description TEXT,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS emission_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            category TEXT NOT NULL,
            subcategory TEXT NOT NULL,
            activity TEXT NOT NULL,
            quantity REAL NOT NULL,
            unit TEXT NOT NULL,
            emission_kg REAL NOT NULL,
            date TEXT NOT NULL,
            notes TEXT,
            verified INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS reduction_goals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            target_kg REAL NOT NULL,
            current_kg REAL DEFAULT 0,
            start_date TEXT NOT NULL,
            end_date TEXT NOT NULL,
            description TEXT,
            status TEXT DEFAULT 'active',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            report_type TEXT NOT NULL,
            title TEXT NOT NULL,
            period_start TEXT NOT NULL,
            period_end TEXT NOT NULL,
            total_emissions REAL NOT NULL,
            data TEXT NOT NULL,
            status TEXT DEFAULT 'draft',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            action TEXT NOT NULL,
            details TEXT,
            ip_address TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS recommendations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            impact_level TEXT NOT NULL,
            estimated_reduction REAL NOT NULL
        );
    ''')

    # Seed emission factors
    factors = [
        ('Transportation', 'Road', 'Petrol Car (per km)', 0.21, 'km', 'Average petrol car CO2 emission'),
        ('Transportation', 'Road', 'Diesel Car (per km)', 0.17, 'km', 'Average diesel car CO2 emission'),
        ('Transportation', 'Road', 'Electric Car (per km)', 0.05, 'km', 'EV with average grid electricity'),
        ('Transportation', 'Road', 'Motorcycle (per km)', 0.11, 'km', 'Average motorcycle emission'),
        ('Transportation', 'Public', 'Bus (per km)', 0.089, 'km', 'Public bus per passenger km'),
        ('Transportation', 'Public', 'Metro/Train (per km)', 0.041, 'km', 'Urban rail per passenger km'),
        ('Transportation', 'Air', 'Domestic Flight (per km)', 0.255, 'km', 'Short-haul flight per passenger km'),
        ('Transportation', 'Air', 'International Flight (per km)', 0.195, 'km', 'Long-haul flight per passenger km'),
        ('Energy', 'Electricity', 'Grid Electricity (India)', 0.82, 'kWh', 'Indian grid average emission factor'),
        ('Energy', 'Electricity', 'Solar Power', 0.041, 'kWh', 'Solar panel lifecycle emissions'),
        ('Energy', 'Fuel', 'Natural Gas', 2.204, 'cubic meter', 'Combustion of natural gas'),
        ('Energy', 'Fuel', 'LPG Cooking Gas', 1.51, 'kg', 'Liquefied petroleum gas'),
        ('Energy', 'Fuel', 'Diesel Generator', 2.68, 'liter', 'Diesel combustion emissions'),
        ('Industry', 'Manufacturing', 'Steel Production', 1.85, 'kg', 'Per kg of steel produced'),
        ('Industry', 'Manufacturing', 'Cement Production', 0.93, 'kg', 'Per kg of cement produced'),
        ('Industry', 'Manufacturing', 'Aluminum Production', 11.5, 'kg', 'Per kg of aluminum produced'),
        ('Waste', 'Solid Waste', 'Landfill Waste', 0.5, 'kg', 'Per kg of waste to landfill'),
        ('Waste', 'Solid Waste', 'Recycled Waste', 0.02, 'kg', 'Per kg of recycled material'),
        ('Waste', 'Wastewater', 'Wastewater Treatment', 0.38, 'cubic meter', 'Per cubic meter treated'),
        ('Agriculture', 'Livestock', 'Cattle (per head/year)', 2300, 'animal', 'Methane from beef cattle annually'),
        ('Agriculture', 'Crops', 'Rice Cultivation (per ha)', 1200, 'hectare', 'Methane from paddy fields per ha'),
        ('Food', 'Diet', 'Beef (per kg)', 27.0, 'kg', 'Beef production lifecycle'),
        ('Food', 'Diet', 'Chicken (per kg)', 6.9, 'kg', 'Poultry production lifecycle'),
        ('Food', 'Diet', 'Vegetables (per kg)', 2.0, 'kg', 'Average vegetable footprint'),
        ('Food', 'Diet', 'Dairy Milk (per liter)', 3.2, 'liter', 'Dairy milk production'),
    ]

    existing = c.execute('SELECT COUNT(*) FROM emission_factors').fetchone()[0]
    if existing == 0:
        c.executemany(
            'INSERT INTO emission_factors (category, subcategory, activity, factor, unit, description) VALUES (?,?,?,?,?,?)',
            factors
        )

    # Seed users
    users = [
        ('Admin User', 'admin@carbon.gov', hash_password('admin123'), 'admin', None, None),
        ('Rahul Sharma', 'rahul@gmail.com', hash_password('user123'), 'general', None, None),
        ('Priya Patel', 'priya@gmail.com', hash_password('user123'), 'general', None, None),
        ('Tata Motors', 'eco@tatamotors.com', hash_password('org123'), 'organization', 'Tata Motors Ltd', 'Sustainability'),
        ('Infosys CSR', 'csr@infosys.com', hash_password('org123'), 'organization', 'Infosys Ltd', 'CSR Division'),
        ('Dr. Anjali Singh', 'analyst@enviro.in', hash_password('analyst123'), 'analyst', None, None),
        ('CPCB Authority', 'authority@cpcb.gov.in', hash_password('auth123'), 'authority', 'CPCB', 'Regulation'),
    ]

    existing_users = c.execute('SELECT COUNT(*) FROM users').fetchone()[0]
    if existing_users == 0:
        c.executemany(
            'INSERT INTO users (name, email, password, role, organization, department) VALUES (?,?,?,?,?,?)',
            users
        )

    # Seed emission records for demo
    existing_records = c.execute('SELECT COUNT(*) FROM emission_records').fetchone()[0]
    if existing_records == 0:
        base_date = datetime.now() - timedelta(days=90)
        records = []
        user_ids = [2, 3, 4, 5]
        activities = [
            ('Transportation', 'Road', 'Petrol Car (per km)', 0.21, 'km'),
            ('Energy', 'Electricity', 'Grid Electricity (India)', 0.82, 'kWh'),
            ('Food', 'Diet', 'Beef (per kg)', 27.0, 'kg'),
            ('Transportation', 'Public', 'Bus (per km)', 0.089, 'km'),
            ('Energy', 'Fuel', 'LPG Cooking Gas', 1.51, 'kg'),
        ]
        for i in range(120):
            uid = random.choice(user_ids)
            act = random.choice(activities)
            qty = round(random.uniform(5, 200), 2)
            emission = round(qty * act[3], 3)
            date = (base_date + timedelta(days=random.randint(0, 90))).strftime('%Y-%m-%d')
            records.append((uid, act[0], act[1], act[2], qty, act[4], emission, date, ''))

        c.executemany(
            'INSERT INTO emission_records (user_id, category, subcategory, activity, quantity, unit, emission_kg, date, notes) VALUES (?,?,?,?,?,?,?,?,?)',
            records
        )

    # Seed recommendations
    recs = [
        ('Transportation', 'Switch to Electric Vehicle', 'Replace your petrol/diesel car with an EV to reduce transport emissions by up to 75%.', 'High', 1500),
        ('Transportation', 'Use Public Transport', 'Taking the bus or metro instead of driving reduces per-km emissions by over 50%.', 'High', 800),
        ('Transportation', 'Carpool to Work', 'Sharing your commute with 3 others cuts your transport footprint by 75%.', 'Medium', 600),
        ('Energy', 'Install Solar Panels', 'Rooftop solar can offset 80-100% of your home electricity emissions.', 'High', 1200),
        ('Energy', 'Switch to LED Lighting', 'LED bulbs use 75% less energy than incandescent, saving ~200 kg CO2/year.', 'Low', 200),
        ('Energy', 'Use Energy-Efficient Appliances', 'BEE 5-star rated appliances can cut electricity consumption by 30%.', 'Medium', 400),
        ('Food', 'Reduce Beef Consumption', 'Replacing beef with plant proteins once a week saves ~1,500 kg CO2/year.', 'High', 1500),
        ('Food', 'Eat Seasonal & Local Food', 'Locally grown seasonal produce has a fraction of the transport emissions.', 'Low', 150),
        ('Waste', 'Compost Food Waste', 'Composting keeps organic waste from landfill, cutting methane emissions.', 'Medium', 250),
        ('Waste', 'Recycle Regularly', 'Recycling paper, plastic, and metal saves significant industrial emissions.', 'Medium', 300),
    ]
    existing_recs = c.execute('SELECT COUNT(*) FROM recommendations').fetchone()[0]
    if existing_recs == 0:
        c.executemany(
            'INSERT INTO recommendations (category, title, description, impact_level, estimated_reduction) VALUES (?,?,?,?,?)',
            recs
        )

    conn.commit()
    conn.close()
    print("Database initialized with seed data.")
