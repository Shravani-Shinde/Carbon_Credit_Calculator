from flask import Blueprint, request, jsonify
from database import get_db
from routes.auth import get_current_user

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/summary', methods=['GET'])
def summary():
    user_data = get_current_user()
    if not user_data:
        return jsonify({'error': 'Unauthorized'}), 401
    uid = user_data['user_id']
    role = user_data['role']
    db = get_db()

    if role in ('admin', 'analyst', 'authority'):
        total = db.execute('SELECT COALESCE(SUM(emission_kg),0) as t FROM emission_records').fetchone()['t']
        monthly = db.execute(
            '''SELECT strftime('%Y-%m', date) as month, SUM(emission_kg) as total
               FROM emission_records GROUP BY month ORDER BY month DESC LIMIT 12'''
        ).fetchall()
        by_category = db.execute(
            'SELECT category, SUM(emission_kg) as total FROM emission_records GROUP BY category'
        ).fetchall()
        user_count = db.execute('SELECT COUNT(*) as c FROM users WHERE is_active=1').fetchone()['c']
        record_count = db.execute('SELECT COUNT(*) as c FROM emission_records').fetchone()['c']
        top_users = db.execute(
            '''SELECT u.name, u.organization, SUM(er.emission_kg) as total
               FROM emission_records er JOIN users u ON er.user_id=u.id
               GROUP BY er.user_id ORDER BY total DESC LIMIT 5'''
        ).fetchall()
        db.close()
        return jsonify({
            'total_emissions': round(total, 2),
            'monthly_trend': [dict(r) for r in reversed(monthly)],
            'by_category': [dict(r) for r in by_category],
            'user_count': user_count,
            'record_count': record_count,
            'top_emitters': [dict(r) for r in top_users]
        })
    else:
        total = db.execute(
            'SELECT COALESCE(SUM(emission_kg),0) as t FROM emission_records WHERE user_id=?', (uid,)
        ).fetchone()['t']
        monthly = db.execute(
            '''SELECT strftime('%Y-%m', date) as month, SUM(emission_kg) as total
               FROM emission_records WHERE user_id=? GROUP BY month ORDER BY month DESC LIMIT 12''',
            (uid,)
        ).fetchall()
        by_category = db.execute(
            '''SELECT category, SUM(emission_kg) as total
               FROM emission_records WHERE user_id=? GROUP BY category''',
            (uid,)
        ).fetchall()
        goals = db.execute(
            'SELECT * FROM reduction_goals WHERE user_id=? AND status="active"', (uid,)
        ).fetchall()
        this_month = db.execute(
            '''SELECT COALESCE(SUM(emission_kg),0) as t FROM emission_records
               WHERE user_id=? AND strftime('%Y-%m', date)=strftime('%Y-%m','now')''',
            (uid,)
        ).fetchone()['t']
        last_month = db.execute(
            '''SELECT COALESCE(SUM(emission_kg),0) as t FROM emission_records
               WHERE user_id=? AND strftime('%Y-%m', date)=strftime('%Y-%m', date('now','-1 month'))''',
            (uid,)
        ).fetchone()['t']
        db.close()
        change_pct = 0
        if last_month > 0:
            change_pct = round(((this_month - last_month) / last_month) * 100, 1)
        return jsonify({
            'total_emissions': round(total, 2),
            'this_month': round(this_month, 2),
            'last_month': round(last_month, 2),
            'change_pct': change_pct,
            'monthly_trend': [dict(r) for r in reversed(monthly)],
            'by_category': [dict(r) for r in by_category],
            'active_goals': [dict(r) for r in goals]
        })

@dashboard_bp.route('/department', methods=['GET'])
def department_emissions():
    user_data = get_current_user()
    if not user_data or user_data['role'] not in ('organization', 'admin'):
        return jsonify({'error': 'Unauthorized'}), 401
    db = get_db()
    data = db.execute(
        '''SELECT u.department, SUM(er.emission_kg) as total, COUNT(er.id) as records
           FROM emission_records er JOIN users u ON er.user_id=u.id
           WHERE u.organization IS NOT NULL GROUP BY u.department'''
    ).fetchall()
    db.close()
    return jsonify([dict(r) for r in data])
