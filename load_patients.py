#!/usr/bin/env python
"""Load patient test data into database"""
import sys
import json
sys.path.insert(0, './Patient-Service/backend')

from app import app, db, Patient

def load_patients():
    with app.app_context():
        try:
            with open('./Patient-Service/backend/patients_data.json', 'r', encoding='utf-8') as f:
                patients_data = json.load(f)
            
            for p_data in patients_data:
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
            
            db.session.commit()
            count = Patient.query.count()
            print(f'✅ Patients chargés: {count}')
        except Exception as e:
            print(f'❌ Erreur: {e}')

if __name__ == '__main__':
    load_patients()
