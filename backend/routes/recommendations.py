from flask import Blueprint, request, jsonify
from database import get_db
from routes.auth import get_current_user

recommendations_bp = Blueprint('recommendations', __name__)

@recommendations_bp.route('/', methods=['GET'])
def get_recommendations():
    user_data = get_current_user()
    if not user_data:
        return jsonify({'error': 'Unauthorized'}), 401
    db = get_db()
    uid = user_data['user_id']
    top_category = db.execute(
        '''SELECT category FROM emission_records WHERE user_id=?
           GROUP BY category ORDER BY SUM(emission_kg) DESC LIMIT 1''',
        (uid,)
    ).fetchone()

    if top_category:
        recs = db.execute(
            'SELECT * FROM recommendations WHERE category=? ORDER BY estimated_reduction DESC',
            (top_category['category'],)
        ).fetchall()
        others = db.execute(
            'SELECT * FROM recommendations WHERE category!=? ORDER BY impact_level DESC LIMIT 4',
            (top_category['category'],)
        ).fetchall()
        result = [dict(r) for r in recs] + [dict(r) for r in others]
    else:
        recs = db.execute('SELECT * FROM recommendations ORDER BY estimated_reduction DESC LIMIT 8').fetchall()
        result = [dict(r) for r in recs]

    db.close()
    return jsonify(result)
