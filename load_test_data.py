#!/usr/bin/env python
"""Load test data into RDV database"""

import sys
sys.path.insert(0, './RDV-Service/backend')

from app import app, db, RendezVous

def load_test_data():
    with app.app_context():
        # Create test data for 2026-01-30 (today in our test env)
        test_rdvs = [
            RendezVous(
                id_patient='PT001',
                nom_patient='touala asma',
                id_medecin='4',
                nom_medecin='Dich moh',
                date_rdv='2026-01-30',
                heure='14:00',
                motif='kk',
                statut='En attente'
            ),
            RendezVous(
                id_patient='PT002',
                nom_patient='hammo chahinez',
                id_medecin='3',
                nom_medecin='Dich moh',
                date_rdv='2026-01-30',
                heure='16:00',
                motif='test',
                statut='En attente'
            )
        ]
        
        for rdv in test_rdvs:
            db.session.add(rdv)
        
        db.session.commit()
        
        # Verify
        all_rdvs = RendezVous.query.all()
        print(f'✅ Loaded {len(all_rdvs)} appointments')
        for rdv in all_rdvs:
            print(f'  RDV {rdv.id_rdv}: Doctor {rdv.id_medecin}, Date: {rdv.date_rdv}, Time: {rdv.heure}')

if __name__ == '__main__':
    load_test_data()
