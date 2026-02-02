from app import app, db, RendezVous

with app.app_context():
    # Create test data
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
    all_rdvs = RendezVous.query.all()
    print(f'Loaded {len(all_rdvs)} appointments')
