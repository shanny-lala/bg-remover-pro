import os
from flask import Flask, send_from_directory
from flask_cors import CORS
from infrastructure.processor import RembgProcessor
from core.use_cases import RemoveBackgroundUseCase
from web.routes import setup_routes

# Define the path to the frontend directory relative to this file
frontend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'frontend'))

app = Flask(__name__, static_folder=frontend_dir, static_url_path='')
CORS(app) # Autorise le frontend séparé à appeler l'API

# Injection des dépendances
processor = RembgProcessor()
remove_bg_use_case = RemoveBackgroundUseCase(processor)

# Configuration des routes
setup_routes(app, remove_bg_use_case)

@app.route('/')
def serve_index():
    return send_from_directory(app.static_folder, 'index.html')

if __name__ == '__main__':
    app.run(debug=True, port=5000)
