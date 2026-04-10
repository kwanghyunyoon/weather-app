"""Flask app factory"""

import os
from flask import Flask
from config import config

def create_app(config_name='development'):
    """Create and configure the Flask application"""
    # Get the root directory (where run.py is located)
    root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    
    app = Flask(
        __name__,
        template_folder=os.path.join(root_dir, 'templates'),
        static_folder=os.path.join(root_dir, 'static')
    )
    
    # Load configuration
    app.config.from_object(config[config_name])
    
    # Register blueprints
    from app.main import main_bp
    app.register_blueprint(main_bp)
    
    return app
