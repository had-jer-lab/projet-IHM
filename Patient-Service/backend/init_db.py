#!/usr/bin/env python
"""Initialize Patient Service Database"""

import os
import sys
import json
from app import app, db, Patient

# Initialize database tables
def init_db():
    with app.app_context():
        print("🗄️  Initializing Patient Service Database...")
        
        # Create all tables
        db.create_all()
        print("✅ Database tables created successfully!")
        
        # Load sample patient data
        try:
            data_file = os.path.join(os.path.dirname(__file__), 'patients_data.json')
            if os.path.exists(data_file):
                with open(data_file, 'r', encoding='utf-8') as f:
                    patients_data = json.load(f)
                
                for patient_data in patients_data:
                    # Check if patient already exists
                    existing = Patient.query.filter_by(id=patient_data['id']).first()
                    if not existing:
                        patient = Patient(
                            id=patient_data['id'],
                            nom=patient_data['nom'],
                            prenom=patient_data['prenom'],
                            date_naissance=patient_data['date_naissance'],
                            sexe=patient_data['sexe'],
                            telephone=patient_data['telephone'],
                            email=patient_data.get('email', ''),
                            adresse=patient_data['adresse'],
                            groupe_sanguin=patient_data['groupe_sanguin'],
                            allergies=patient_data.get('allergies', ''),
                            maladies=patient_data.get('maladies', '')
                        )
                        db.session.add(patient)
                
                db.session.commit()
                print(f"✅ Loaded {len(patients_data)} sample patients")
        except Exception as e:
            print(f"⚠️  Could not load sample data: {e}")
        
        # Print created tables
        from app import Patient, Observation, Ordonnance
        print(f"✅ Patient table: {Patient.__tablename__}")
        print(f"✅ Observation table: {Observation.__tablename__}")
        print(f"✅ Ordonnance table: {Ordonnance.__tablename__}")
        
        print("✅ Database initialization complete!")

if __name__ == '__main__':
    try:
        init_db()
    except Exception as e:
        print(f"❌ Error initializing database: {e}")
        sys.exit(1)
