#!/usr/bin/env python
"""Initialize RDV Service Database"""

import os
import sys
import json
from app import app, db, RendezVous

# Initialize database tables
def init_db():
    with app.app_context():
        print("🗄️  Initializing RDV Service Database...")
        
        # Create all tables
        db.create_all()
        print("✅ Database tables created successfully!")
        
        # Load sample RDV data
        try:
            data_file = os.path.join(os.path.dirname(__file__), 'rdv_data.json')
            if os.path.exists(data_file):
                with open(data_file, 'r', encoding='utf-8') as f:
                    rdv_data = json.load(f)
                
                for rdv_item in rdv_data:
                    # Check if RDV already exists
                    existing = RendezVous.query.filter_by(id=rdv_item['id']).first()
                    if not existing:
                        rdv = RendezVous(
                            id=rdv_item['id'],
                            heure=rdv_item['heure'],
                            patient=rdv_item['patient'],
                            patient_id=rdv_item.get('patient_id', ''),
                            medecin=rdv_item['medecin'],
                            medecin_id=rdv_item.get('medecin_id'),
                            motif=rdv_item['motif'],
                            statut=rdv_item['statut']
                        )
                        db.session.add(rdv)
                
                db.session.commit()
                print(f"✅ Loaded {len(rdv_data)} sample appointments")
        except Exception as e:
            print(f"⚠️  Could not load sample data: {e}")
        
        # Print created tables
        from app import RendezVous, Facture
        print(f"✅ RendezVous table: {RendezVous.__tablename__}")
        print(f"✅ Facture table: {Facture.__tablename__}")
        
        print("✅ Database initialization complete!")

if __name__ == '__main__':
    try:
        init_db()
    except Exception as e:
        print(f"❌ Error initializing database: {e}")
        sys.exit(1)
