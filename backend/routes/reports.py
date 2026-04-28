import json
from flask import Blueprint, request, jsonify
from database import get_db
from routes.auth import get_current_user

reports_bp = Blueprint('reports', __name__)

@reports_bp.route('/', methods=['GET'])
def get_reports():
    user_data = get_current_user()
    if not user_data:
        return jsonify({'error': 'Unauthorized'}), 401
    db = get_db()
    if user_data['role'] in ('admin', 'analyst', 'authority'):
        rows = db.execute(
            '''SELECT r.*, u.name as author_name FROM reports r
               JOIN users u ON r.user_id=u.id ORDER BY r.created_at DESC'''
        ).fetchall()
    else:
        rows = db.execute(
            'SELECT * FROM reports WHERE user_id=? ORDER BY created_at DESC',
            (user_data['user_id'],)
        ).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@reports_bp.route('/generate', methods=['POST'])
def generate_report():
    user_data = get_current_user()
    if not user_data:
        return jsonify({'error': 'Unauthorized'}), 401
    data = request.json
    uid = user_data['user_id']
    role = user_data['role']
    db = get_db()

    start = data.get('start_date', '2024-01-01')
    end = data.get('end_date', '2024-12-31')

    if role in ('admin', 'analyst', 'authority'):
        records = db.execute(
            '''SELECT er.*, u.name as user_name FROM emission_records er
               JOIN users u ON er.user_id=u.id
               WHERE er.date BETWEEN ? AND ? ORDER BY er.date''',
            (start, end)
        ).fetchall()
    else:
        records = db.execute(
            'SELECT * FROM emission_records WHERE user_id=? AND date BETWEEN ? AND ? ORDER BY date',
            (uid, start, end)
        ).fetchall()

    records_list = [dict(r) for r in records]
    total = sum(r['emission_kg'] for r in records_list)
    by_cat = {}
    for r in records_list:
        by_cat[r['category']] = by_cat.get(r['category'], 0) + r['emission_kg']

    report_data = {
        'records_count': len(records_list),
        'total_emissions': round(total, 2),
        'by_category': by_cat,
        'records': records_list[:50]
    }

    title_map = {
        'general': 'Personal Emission Report',
        'organization': 'Organizational Emission Report',
        'analyst': 'Environmental Analysis Report',
        'authority': 'Regulatory Compliance Report',
        'admin': 'System-Wide Emission Report'
    }

    db.execute(
        '''INSERT INTO reports (user_id, report_type, title, period_start, period_end, total_emissions, data, status)
           VALUES (?,?,?,?,?,?,?,?)''',
        (uid, role, title_map.get(role, 'Emission Report'),
         start, end, round(total, 2), json.dumps(report_data), 'final')
    )
    db.commit()
    db.close()
    return jsonify({'message': 'Report generated', 'data': report_data}), 201

@reports_bp.route('/<int:report_id>', methods=['GET'])
def get_report(report_id):
    user_data = get_current_user()
    if not user_data:
        return jsonify({'error': 'Unauthorized'}), 401
    db = get_db()
    row = db.execute('SELECT * FROM reports WHERE id=?', (report_id,)).fetchone()
    db.close()
    if not row:
        return jsonify({'error': 'Not found'}), 404
    r = dict(row)
    r['data'] = json.loads(r['data'])
    return jsonify(r)
