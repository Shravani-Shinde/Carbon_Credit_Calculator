from flask import Blueprint, request, jsonify
from database import get_db
from routes.auth import get_current_user

emissions_bp = Blueprint('emissions', __name__)

@emissions_bp.route('/factors', methods=['GET'])
def get_factors():
    db = get_db()
    rows = db.execute('SELECT * FROM emission_factors ORDER BY category, subcategory').fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@emissions_bp.route('/calculate', methods=['POST'])
def calculate():
    data = request.json
    db = get_db()
    factor_row = db.execute(
        'SELECT factor FROM emission_factors WHERE activity=?',
        (data['activity'],)
    ).fetchone()
    db.close()
    if not factor_row:
        return jsonify({'error': 'Activity not found'}), 404
    emission_kg = round(data['quantity'] * factor_row['factor'], 4)
    return jsonify({'emission_kg': emission_kg, 'factor': factor_row['factor']})

@emissions_bp.route('/record', methods=['POST'])
def add_record():
    user_data = get_current_user()
    if not user_data:
        return jsonify({'error': 'Unauthorized'}), 401
    data = request.json
    db = get_db()
    factor_row = db.execute(
        'SELECT factor, unit FROM emission_factors WHERE activity=?',
        (data['activity'],)
    ).fetchone()
    if not factor_row:
        db.close()
        return jsonify({'error': 'Activity not found'}), 404
    emission_kg = round(data['quantity'] * factor_row['factor'], 4)
    db.execute(
        '''INSERT INTO emission_records
           (user_id, category, subcategory, activity, quantity, unit, emission_kg, date, notes)
           VALUES (?,?,?,?,?,?,?,?,?)''',
        (user_data['user_id'], data['category'], data['subcategory'],
         data['activity'], data['quantity'], factor_row['unit'],
         emission_kg, data['date'], data.get('notes', ''))
    )
    db.commit()
    db.close()
    return jsonify({'message': 'Record added', 'emission_kg': emission_kg}), 201

@emissions_bp.route('/records', methods=['GET'])
def get_records():
    user_data = get_current_user()
    if not user_data:
        return jsonify({'error': 'Unauthorized'}), 401
    db = get_db()
    uid = user_data['user_id']
    role = user_data['role']
    if role in ('admin', 'analyst', 'authority'):
        rows = db.execute(
            '''SELECT er.*, u.name as user_name, u.organization
               FROM emission_records er
               JOIN users u ON er.user_id = u.id
               ORDER BY er.date DESC LIMIT 200'''
        ).fetchall()
    else:
        rows = db.execute(
            'SELECT * FROM emission_records WHERE user_id=? ORDER BY date DESC',
            (uid,)
        ).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@emissions_bp.route('/records/<int:record_id>', methods=['DELETE'])
def delete_record(record_id):
    user_data = get_current_user()
    if not user_data:
        return jsonify({'error': 'Unauthorized'}), 401
    db = get_db()
    rec = db.execute('SELECT user_id FROM emission_records WHERE id=?', (record_id,)).fetchone()
    if not rec:
        db.close()
        return jsonify({'error': 'Not found'}), 404
    if rec['user_id'] != user_data['user_id'] and user_data['role'] != 'admin':
        db.close()
        return jsonify({'error': 'Forbidden'}), 403
    db.execute('DELETE FROM emission_records WHERE id=?', (record_id,))
    db.commit()
    db.close()
    return jsonify({'message': 'Deleted'})

@emissions_bp.route('/goals', methods=['GET'])
def get_goals():
    user_data = get_current_user()
    if not user_data:
        return jsonify({'error': 'Unauthorized'}), 401
    db = get_db()
    rows = db.execute(
        'SELECT * FROM reduction_goals WHERE user_id=? ORDER BY created_at DESC',
        (user_data['user_id'],)
    ).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@emissions_bp.route('/goals', methods=['POST'])
def add_goal():
    user_data = get_current_user()
    if not user_data:
        return jsonify({'error': 'Unauthorized'}), 401
    data = request.json
    db = get_db()
    db.execute(
        '''INSERT INTO reduction_goals (user_id, target_kg, start_date, end_date, description)
           VALUES (?,?,?,?,?)''',
        (user_data['user_id'], data['target_kg'], data['start_date'], data['end_date'], data.get('description', ''))
    )
    db.commit()
    db.close()
    return jsonify({'message': 'Goal created'}), 201

@emissions_bp.route('/verify/<int:record_id>', methods=['PATCH'])
def verify_record(record_id):
    user_data = get_current_user()
    if not user_data or user_data['role'] not in ('admin', 'analyst'):
        return jsonify({'error': 'Unauthorized'}), 401
    db = get_db()
    db.execute('UPDATE emission_records SET verified=1 WHERE id=?', (record_id,))
    db.commit()
    db.close()
    return jsonify({'message': 'Record verified'})
