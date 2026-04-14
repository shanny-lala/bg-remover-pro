from flask import Flask
from flask_cors import CORS
from infrastructure.processor import RembgProcessor
from core.use_cases import RemoveBackgroundUseCase
from web.routes import setup_routes

app = Flask(__name__)
CORS(app) # Autorise le frontend séparé à appeler l'API

# Injection des dépendances
processor = RembgProcessor()
remove_bg_use_case = RemoveBackgroundUseCase(processor)

# Configuration des routes
setup_routes(app, remove_bg_use_case)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
