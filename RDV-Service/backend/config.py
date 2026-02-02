import os

# Check if running in Docker
USE_DOCKER = os.getenv('USE_DOCKER', 'false').lower() in ['true', '1', 'yes']

if USE_DOCKER:
    # Docker service names (داخل Docker network)
    AUTH_URL = os.getenv('AUTH_SERVICE_URL', 'http://auth-service:5000')
    PATIENTS_URL = os.getenv('PATIENTS_SERVICE_URL', 'http://patient-backend:5000')
    DOCTORS_URL = os.getenv('DOCTORS_SERVICE_URL', 'http://doctors-backend:5000')
    RDV_URL = 'http://rdv-backend:5000'
else:
    # Local development with localhost
    AUTH_URL = os.getenv('AUTH_SERVICE_URL', 'http://localhost:5001')
    PATIENTS_URL = os.getenv('PATIENTS_SERVICE_URL', 'http://localhost:3002')
    DOCTORS_URL = os.getenv('DOCTORS_SERVICE_URL', 'http://localhost:3001')
    RDV_URL = os.getenv('RDV_SERVICE_URL', 'http://localhost:3003')

# Port configuration
PORTS = {
    "RDV": 3003
}

# Database configuration
DATABASE_URI = os.getenv('DATABASE_URI', 'sqlite:///clinique.db')
SECRET_KEY = os.getenv('SECRET_KEY', 'clinique2025')

# Print configuration for debugging
print(f"🚀 Configuration loaded:")
print(f"  - USE_DOCKER: {USE_DOCKER}")
print(f"  - AUTH_URL: {AUTH_URL}")
print(f"  - PATIENTS_URL: {PATIENTS_URL}")
print(f"  - DOCTORS_URL: {DOCTORS_URL}")
print(f"  - RDV_URL: {RDV_URL}")