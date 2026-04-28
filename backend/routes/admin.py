from flask import Blueprint, request, jsonify
from database import get_db
from routes.auth import get_current_user

admin_bp = Blueprint('admin', __name__)

def require_admin():
    user = get_current_user()
    if not user or user['role'] != 'admin':
        return None
    return user

@admin_bp.route('/users', methods=['GET'])
def get_users():
    if not require_admin():
        return jsonify({'error': 'Unauthorized'}), 401
    db = get_db()
    rows = db.execute('SELECT id, name, email, role, organization, department, created_at, is_active FROM users').fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@admin_bp.route('/users/<int:user_id>/toggle', methods=['PATCH'])
def toggle_user(user_id):
    if not require_admin():
        return jsonify({'error': 'Unauthorized'}), 401
    db = get_db()
    user = db.execute('SELECT is_active FROM users WHERE id=?', (user_id,)).fetchone()
    if not user:
        db.close()
        return jsonify({'error': 'Not found'}), 404
    new_status = 0 if user['is_active'] else 1
    db.execute('UPDATE users SET is_active=? WHERE id=?', (new_status, user_id))
    db.commit()
    db.close()
    return jsonify({'is_active': new_status})

@admin_bp.route('/emission-factors', methods=['GET'])
def get_factors():
    if not require_admin():
        return jsonify({'error': 'Unauthorized'}), 401
    db = get_db()
    rows = db.execute('SELECT * FROM emission_factors ORDER BY category').fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@admin_bp.route('/emission-factors/<int:factor_id>', methods=['PUT'])
def update_factor(factor_id):
    if not require_admin():
        return jsonify({'error': 'Unauthorized'}), 401
    data = request.json
    db = get_db()
    db.execute(
        'UPDATE emission_factors SET factor=?, description=?, updated_at=CURRENT_TIMESTAMP WHERE id=?',
        (data['factor'], data.get('description', ''), factor_id)
    )
    db.commit()
    db.close()
    return jsonify({'message': 'Factor updated'})

@admin_bp.route('/stats', methods=['GET'])
def admin_stats():
    if not require_admin():
        return jsonify({'error': 'Unauthorized'}), 401
    db = get_db()
    total_users = db.execute('SELECT COUNT(*) as c FROM users').fetchone()['c']
    active_users = db.execute('SELECT COUNT(*) as c FROM users WHERE is_active=1').fetchone()['c']
    total_records = db.execute('SELECT COUNT(*) as c FROM emission_records').fetchone()['c']
    total_emissions = db.execute('SELECT COALESCE(SUM(emission_kg),0) as t FROM emission_records').fetchone()['t']
    total_reports = db.execute('SELECT COUNT(*) as c FROM reports').fetchone()['c']
    unverified = db.execute('SELECT COUNT(*) as c FROM emission_records WHERE verified=0').fetchone()['c']
    by_role = db.execute('SELECT role, COUNT(*) as c FROM users GROUP BY role').fetchall()
    recent_activity = db.execute(
        '''SELECT er.date, u.name, er.category, er.emission_kg
           FROM emission_records er JOIN users u ON er.user_id=u.id
           ORDER BY er.created_at DESC LIMIT 10'''
    ).fetchall()
    db.close()
    return jsonify({
        'total_users': total_users,
        'active_users': active_users,
        'total_records': total_records,
        'total_emissions': round(total_emissions, 2),
        'total_reports': total_reports,
        'unverified_records': unverified,
        'users_by_role': [dict(r) for r in by_role],
        'recent_activity': [dict(r) for r in recent_activity]
    })
