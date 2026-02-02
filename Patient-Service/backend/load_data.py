#!/usr/bin/env python
"""Quick test to load sample data"""

import os
import sys
import json

# Change to app directory
os.chdir('/app')
sys.path.insert(0, '/app')

from app import app, db, Patient, RendezVous

print("=" * 50)
print("Loading Sample Patient Data")
print("=" * 50)

with app.app_context():
    # Clear existing patients
    Patient.query.delete()
    db.session.commit()
    print("✅ Cleared existing patient data")
    
    # Load from JSON
    try:
        with open('/app/patients_data.json', 'r', encoding='utf-8') as f:
            data = json.load(f)
            for item in data:
                p = Patient(
                    id=item['id'],
                    nom=item['nom'],
                    prenom=item['prenom'],
                    date_naissance=item['date_naissance'],
                    sexe=item['sexe'],
                    telephone=item['telephone'],
                    email=item.get('email', ''),
                    adresse=item['adresse'],
                    groupe_sanguin=item['groupe_sanguin'],
                    allergies=item.get('allergies', ''),
                    maladies=item.get('maladies', '')
                )
                db.session.add(p)
                print(f"  ✓ Added: {p.prenom} {p.nom}")
        db.session.commit()
        print(f"✅ Successfully loaded {len(data)} patients")
    except Exception as e:
        print(f"❌ Error: {e}")
        db.session.rollback()
    
    # Verify
    count = Patient.query.count()
    print(f"✅ Total patients in database: {count}")
    print("=" * 50)
