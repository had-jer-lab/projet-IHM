#!/usr/bin/env python3
import json
import sys
import os

# Add the Patient service to path
sys.path.insert(0, '/app')

from app import app, db, Patient

def load_patients():
    with app.app_context():
        try:
            # Load patients from JSON
            with open('/app/patients_data.json', 'r', encoding='utf-8') as f:
                patients_data = json.load(f)
            
            count = 0
            for p_data in patients_data:
                # Check if patient already exists
                existing = Patient.query.filter_by(id=p_data['id']).first()
                if not existing:
                    patient = Patient(
                        id=p_data['id'],
                        nom=p_data['nom'],
                        prenom=p_data['prenom'],
                        date_naissance=p_data['date_naissance'],
                        sexe=p_data['sexe'],
                        telephone=p_data['telephone'],
                        email=p_data.get('email', ''),
                        adresse=p_data['adresse'],
                        groupe_sanguin=p_data['groupe_sanguin'],
                        allergies=p_data.get('allergies', ''),
                        maladies=p_data.get('maladies', '')
                    )
                    db.session.add(patient)
                    count += 1
            
            db.session.commit()
            print(f'Successfully loaded {count} new patients')
            
            # Verify
            total = Patient.query.count()
            print(f'Total patients in database: {total}')
            
        except Exception as e:
            print(f'Error loading patients: {e}')
            db.session.rollback()
            sys.exit(1)

if __name__ == '__main__':
    load_patients()
