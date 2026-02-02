#!/usr/bin/env python
"""Load RDV test data"""
from app import app, db, RendezVous
import json

with app.app_context():
    with open('rdv_data.json', 'r', encoding='utf-8') as f:
        rdv_list = json.load(f)
    
    for rdv_data in rdv_list:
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
    print(f'RDV chargés: {count}')
    for rdv in RendezVous.query.all():
        print(f'  - {rdv.patient} à {rdv.heure}')
