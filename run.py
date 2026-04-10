#!/usr/bin/env python3
"""Entry point for running the Flask weather app"""

import os
from app import create_app

if __name__ == '__main__':
    app_env = os.getenv('FLASK_ENV', 'development')
    app = create_app(app_env)
    app.run(host='0.0.0.0', port=5000, debug=app_env == 'development')
