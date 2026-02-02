#!/usr/bin/env python
"""Quick test to load sample RDV data"""

import os
import sys
import json

# Change to app directory
os.chdir('/app')
sys.path.insert(0, '/app')

from app import app, db, RendezVous

print("=" * 50)
print("Loading Sample RDV Data")
print("=" * 50)

with app.app_context():
    # Clear existing RDVs
    RendezVous.query.delete()
    db.session.commit()
    print("✅ Cleared existing RDV data")
    
    # Load from JSON
    try:
        with open('/app/rdv_data.json', 'r', encoding='utf-8') as f:
            data = json.load(f)
            for item in data:
                rdv = RendezVous(
                    id=item['id'],
                    heure=item['heure'],
                    patient=item['patient'],
                    patient_id=item.get('patient_id', ''),
                    medecin=item['medecin'],
                    medecin_id=item.get('medecin_id'),
                    motif=item['motif'],
                    statut=item['statut']
                )
                db.session.add(rdv)
                print(f"  ✓ Added: {item['heure']} - {item['patient']} ({item['statut']})")
        db.session.commit()
        print(f"✅ Successfully loaded {len(data)} RDVs")
    except Exception as e:
        print(f"❌ Error: {e}")
        db.session.rollback()
    
    # Verify
    count = RendezVous.query.count()
    print(f"✅ Total RDVs in database: {count}")
    print("=" * 50)
