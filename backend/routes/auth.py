from flask import Blueprint, request, jsonify
import jwt
import hashlib
from datetime import datetime, timedelta
from database import get_db

auth_bp = Blueprint('auth', __name__)
SECRET_KEY = 'carbon-emission-secret-key-2024'

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def generate_token(user_id, role):
    payload = {
        'user_id': user_id,
        'role': role,
        'exp': datetime.utcnow() + timedelta(hours=24)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm='HS256')

def verify_token(token):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
    except:
        return None

def get_current_user():
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    if not token:
        return None
    return verify_token(token)

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email', '')
    password = data.get('password', '')
    db = get_db()
    user = db.execute(
        'SELECT * FROM users WHERE email=? AND password=? AND is_active=1',
        (email, hash_password(password))
    ).fetchone()
    db.close()
    if not user:
        return jsonify({'error': 'Invalid credentials'}), 401
    token = generate_token(user['id'], user['role'])
    return jsonify({
        'token': token,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'role': user['role'],
            'organization': user['organization'],
            'department': user['department']
        }
    })

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    db = get_db()
    existing = db.execute('SELECT id FROM users WHERE email=?', (data['email'],)).fetchone()
    if existing:
        db.close()
        return jsonify({'error': 'Email already registered'}), 400
    db.execute(
        'INSERT INTO users (name, email, password, role, organization, department) VALUES (?,?,?,?,?,?)',
        (data['name'], data['email'], hash_password(data['password']),
         data.get('role', 'general'), data.get('organization'), data.get('department'))
    )
    db.commit()
    db.close()
    return jsonify({'message': 'Registration successful'}), 201

@auth_bp.route('/me', methods=['GET'])
def me():
    user_data = get_current_user()
    if not user_data:
        return jsonify({'error': 'Unauthorized'}), 401
    db = get_db()
    user = db.execute('SELECT * FROM users WHERE id=?', (user_data['user_id'],)).fetchone()
    db.close()
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify({
        'id': user['id'],
        'name': user['name'],
        'email': user['email'],
        'role': user['role'],
        'organization': user['organization'],
        'department': user['department'],
        'created_at': user['created_at']
    })
