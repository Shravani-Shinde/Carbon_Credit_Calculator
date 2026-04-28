from flask import Flask
from flask_cors import CORS
from database import init_db
from routes.auth import auth_bp
from routes.emissions import emissions_bp
from routes.dashboard import dashboard_bp
from routes.reports import reports_bp
from routes.admin import admin_bp
from routes.recommendations import recommendations_bp

app = Flask(__name__)
app.config['SECRET_KEY'] = 'carbon-emission-secret-key-2024'
CORS(app, resources={r"/api/*": {"origins": "*"}})

app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(emissions_bp, url_prefix='/api/emissions')
app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
app.register_blueprint(reports_bp, url_prefix='/api/reports')
app.register_blueprint(admin_bp, url_prefix='/api/admin')
app.register_blueprint(recommendations_bp, url_prefix='/api/recommendations')

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000)
