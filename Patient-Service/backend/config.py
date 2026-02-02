import os

# Check if running in Docker
USE_DOCKER = os.getenv('USE_DOCKER', 'false').lower() == 'true'

if USE_DOCKER:
    # Docker service names
    AUTH_URL = os.getenv('AUTH_SERVICE_URL', 'http://auth-service:5000')
    PATIENTS_URL = 'http://patient-backend:5000'
    DOCTORS_URL = os.getenv('DOCTORS_SERVICE_URL', 'http://doctors-backend:5000')
    RDV_URL = os.getenv('RDV_SERVICE_URL', 'http://rdv-backend:5000')
else:
    # Local development with localhost
    AUTH_URL = os.getenv('AUTH_SERVICE_URL', 'http://localhost:5001')
    PATIENTS_URL = 'http://localhost:5003'
    DOCTORS_URL = os.getenv('DOCTORS_SERVICE_URL', 'http://localhost:3001')
    RDV_URL = os.getenv('RDV_SERVICE_URL', 'http://localhost:3003')

# Service configuration
PORTS = {
    "PATIENTS": 5001
}

# RDV Service URL (used in filters)
RDV_SERVICE_URL = RDV_URL