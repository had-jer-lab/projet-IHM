import os

# ===================================================
# Configuration partagée pour tous les microservices
# ===================================================

# Détection de l'environnement
USE_DOCKER = os.getenv('USE_DOCKER', 'false').lower() == 'true'

# URLs des services en développement (localhost)
DEV_URLS = {
    'AUTH': 'http://localhost:5001',
    'PATIENTS': 'http://localhost:5003',
    'DOCTORS': 'http://localhost:5002',
    'DOCTORS_FRONTEND': 'http://localhost:3001',
    'RDV': 'http://localhost:3003'
}

# URLs des services avec Docker (noms de conteneurs)
DOCKER_URLS = {
    'AUTH': 'http://auth-service:5000',
    'PATIENTS': 'http://patient-backend:5000',
    'DOCTORS': 'http://doctors-backend:5000',
    'DOCTORS_FRONTEND': 'http://doctors-frontend:3000',
    'RDV': 'http://rdv-backend:5000'
}

# Sélection automatique selon l'environnement
ACTIVE_URLS = DOCKER_URLS if USE_DOCKER else DEV_URLS

# Export des URLs pour utilisation dans l'application
AUTH_URL = ACTIVE_URLS['AUTH']
PATIENTS_URL = ACTIVE_URLS['PATIENTS']
DOCTORS_URL = ACTIVE_URLS['DOCTORS']
DOCTORS_FRONTEND_URL = ACTIVE_URLS['DOCTORS_FRONTEND']
RDV_URL = ACTIVE_URLS['RDV']

# Configuration de la base de données
DATABASE_URI = os.getenv('DATABASE_URI', 'sqlite:///instance/base.db')
SECRET_KEY = os.getenv('SECRET_KEY', 'clinique2025')

print(f"🔧 Configuration chargée - Mode: {'DOCKER' if USE_DOCKER else 'DEVELOPMENT'}")
print(f"📍 DOCTORS_URL: {DOCTORS_URL}")