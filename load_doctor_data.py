#!/usr/bin/env python3
import json
import sys

# Add the Doctors service to path
sys.path.insert(0, '/app')

from app import app, db, Doctor

def load_doctors():
    with app.app_context():
        try:
            # Load doctors from JSON
            with open('/app/doctors_data.json', 'r', encoding='utf-8') as f:
                doctors_data = json.load(f)
            
            count = 0
            for d_data in doctors_data:
                # Check if doctor already exists
                existing = Doctor.query.filter_by(id=d_data['id']).first()
                if not existing:
                    doctor = Doctor(
                        id=d_data['id'],
                        name=d_data['name'],
                        speciality=d_data['speciality'],
                        status=d_data['status'],
                        patients=d_data['patients']
                    )
                    db.session.add(doctor)
                    count += 1
            
            db.session.commit()
            print(f'Successfully loaded {count} new doctors')
            
            # Verify
            total = Doctor.query.count()
            print(f'Total doctors in database: {total}')
            
        except Exception as e:
            print(f'Error loading doctors: {e}')
            db.session.rollback()
            sys.exit(1)

if __name__ == '__main__':
    load_doctors()
