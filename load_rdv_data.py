#!/usr/bin/env python
"""Load RDV test data into database"""

import json
import os
import sys

# Setup Flask app context
sys.path.insert(0, './RDV-Service/backend')
from app import app, db, RendezVous

def load_rdv_data():
    with app.app_context():
        # Load RDV data from file
        data_file = './RDV-Service/backend/rdv_data.json'
        
        if os.path.exists(data_file):
            with open(data_file, 'r', encoding='utf-8') as f:
                rdv_list = json.load(f)
            
            for rdv_data in rdv_list:
                # Check if RDV already exists
                existing = RendezVous.query.filter_by(id=rdv_data['id']).first()
                if not existing:
                    rdv = RendezVous(
                        id=rdv_data['id'],
                        heure=rdv_data['heure'],
                        patient=rdv_data['patient'],
                        patient_id=rdv_data.get('patient_id', ''),
                        medecin=rdv_data['medecin'],
                        medecin_id=rdv_data.get('medecin_id'),
                        motif=rdv_data['motif'],
                        statut=rdv_data['statut']
                    )
                    db.session.add(rdv)
            
            db.session.commit()
            count = RendezVous.query.count()
            print(f'✅ Total RDV loaded: {count}')
            
            # Display loaded data
            rdvs = RendezVous.query.all()
            print("\nRDV Data:")
            for rdv in rdvs:
                print(f"  • {rdv.patient} - {rdv.heure} - Dr. {rdv.medecin} ({rdv.statut})")
        else:
            print(f"❌ Data file not found: {data_file}")

if __name__ == '__main__':
    load_rdv_data()
