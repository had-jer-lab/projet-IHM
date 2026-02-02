# Ajustements de la Récupération du Dernier RDV pour les Patients

## Résumé des Changements

Optimisation et amélioration de la récupération du dernier rendez-vous (RDV) pour les patients dans l'ensemble du système MediManage.

## Fichiers Modifiés

### 1. **Patient-Service/backend/app.py**
**Endpoint:** `/api/patients/<patient_id>/last-rdv`

**Améliorations:**
- Augmentation du timeout de 3s à 5s pour une meilleure fiabilité réseau
- Ajout de gestion d'erreur explicite avec logging
- Restructuration de la réponse pour assurer une cohérence avec le frontend
- Les données retournées incluent maintenant:
  - `date_rdv` (date du rendez-vous)
  - `heure` (heure du rendez-vous)
  - `id_rdv` (identifiant du RDV)
  - `nom_medecin` (nom du médecin)
  - `motif` (motif de la consultation)
  - `statut` (statut du RDV: En attente, Terminé, Confirmé, etc.)

**Avant:**
```python
@app.route('/api/patients/<patient_id>/last-rdv', methods=['GET'])
def get_patient_last_rdv(patient_id):
    try:
        response = requests.get(f"{RDV_API_URL}/api/rdv/patient/{patient_id}/last", timeout=3)
        if response.status_code == 200:
            return jsonify(response.json())
        return jsonify({"last_rdv": None})
    except:
        return jsonify({"last_rdv": None})
```

**Après:**
```python
@app.route('/api/patients/<patient_id>/last-rdv', methods=['GET'])
def get_patient_last_rdv(patient_id):
    try:
        response = requests.get(f"{RDV_API_URL}/api/rdv/patient/{patient_id}/last", timeout=5)
        if response.status_code == 200:
            data = response.json()
            if 'date_rdv' in data:
                return jsonify({
                    'date_rdv': data['date_rdv'],
                    'heure': data.get('heure'),
                    'id_rdv': data.get('id_rdv'),
                    'nom_medecin': data.get('nom_medecin'),
                    'motif': data.get('motif'),
                    'statut': data.get('statut')
                })
            return jsonify({"date_rdv": None})
        return jsonify({"date_rdv": None})
    except Exception as e:
        print(f"Error fetching last RDV for patient {patient_id}: {str(e)}")
        return jsonify({"date_rdv": None})
```

### 2. **RDV-Service/backend/app.py**
**Endpoint:** `/api/rdv/patient/<id_patient>/last`

**Améliorations:**
- Ajout de gestion d'erreur explicite
- Meilleure structure de la requête avec `order_by` clair
- Logging des erreurs pour faciliter le débogage
- Garantit que la réponse inclut `date_rdv` pour une cohérence avec le frontend

**Avant:**
```python
@app.route('/api/rdv/patient/<string:id_patient>/last', methods=['GET'])
def get_last_rdv(id_patient):
    rdv = RendezVous.query.filter_by(id_patient=id_patient)\
                          .order_by(RendezVous.date_rdv.desc())\
                          .first()
    if not rdv:
        return jsonify({"last_rdv": None})
    return jsonify(rdv.to_dict())
```

**Après:**
```python
@app.route('/api/rdv/patient/<string:id_patient>/last', methods=['GET'])
def get_last_rdv(id_patient):
    try:
        rdv = RendezVous.query.filter_by(id_patient=id_patient)\
                              .order_by(RendezVous.date_rdv.desc())\
                              .first()
        if not rdv:
            return jsonify({"date_rdv": None}), 200
        return jsonify(rdv.to_dict()), 200
    except Exception as e:
        print(f"Error retrieving last RDV for patient {id_patient}: {str(e)}")
        return jsonify({"date_rdv": None, "error": str(e)}), 200
```

### 3. **Patient-Service/frontend/src/pages/PatientsList.js**
**Fonction:** `loadLastRdv(patientId)`

**Améliorations:**
- Gestion plus robuste de la réponse API
- Support pour les deux formats possibles (`date_rdv` ou `last_rdv`)
- Meilleure gestion des erreurs avec logging
- Définit le texte "Aucun" par défaut si pas de RDV

**Avant:**
```javascript
const loadLastRdv = async (patientId) => {
  try {
    const response = await patientsAPI.getLastRdv(patientId);
    setLastRdvs(prev => ({
      ...prev,
      [patientId]: response.data.date_rdv || 'Aucun'
    }));
  } catch (err) {
    setLastRdvs(prev => ({
      ...prev,
      [patientId]: 'Aucun'
    }));
  }
};
```

**Après:**
```javascript
const loadLastRdv = async (patientId) => {
  try {
    const response = await patientsAPI.getLastRdv(patientId);
    const dateRdv = response.data?.date_rdv || response.data?.last_rdv;
    setLastRdvs(prev => ({
      ...prev,
      [patientId]: dateRdv ? dateRdv : 'Aucun'
    }));
  } catch (err) {
    console.error(`Error loading last RDV for patient ${patientId}:`, err);
    setLastRdvs(prev => ({
      ...prev,
      [patientId]: 'Aucun'
    }));
  }
};
```

### 4. **Patient-Service/frontend/src/pages/PatientDetail.js**
**Fonction:** `loadLastRdv()`

**Améliorations:**
- Vérification explicite de la présence de `date_rdv`
- Définition de `lastRdv` à `null` si pas de données

**Avant:**
```javascript
const loadLastRdv = async () => {
  try {
    const response = await patientsAPI.getLastRdv(id);
    setLastRdv(response.data);
  } catch (err) {
    console.error('Error loading last RDV:', err);
  }
};
```

**Après:**
```javascript
const loadLastRdv = async () => {
  try {
    const response = await patientsAPI.getLastRdv(id);
    if (response.data && response.data.date_rdv) {
      setLastRdv(response.data);
    } else {
      setLastRdv(null);
    }
  } catch (err) {
    console.error('Error loading last RDV:', err);
    setLastRdv(null);
  }
};
```

**Affichage du RDV:**
- Renommé la section "Médecin Traitant" à "Dernier Rendez-vous"
- Ajout de plus d'informations détaillées:
  - Date formatée en français complet
  - Heure du RDV
  - Médecin responsable
  - Motif de la consultation
  - Statut du RDV
- Utilisation de classes CSS pour styliser différents statuts

**Avant:**
```javascript
{/* Médecin Traitant */}
<div className="card doctor-card">
  <h3>Médecin Traitant</h3>
  {lastRdv && lastRdv.nom_medecin ? (
    <div className="doctor-item">
      <div className="doctor-name">
        Dr. {lastRdv.nom_medecin}
      </div>
      {lastRdv.date_rdv && (
        <div className="doctor-date">
          Dernier RDV : {new Date(lastRdv.date_rdv).toLocaleDateString('fr-FR')}
        </div>
      )}
    </div>
  ) : (
    <div className="doctor-empty">
      <p>Aucun rendez-vous enregistré</p>
    </div>
  )}
```

**Après:**
```javascript
{/* Dernier Rendez-vous */}
<div className="card doctor-card">
  <h3>Dernier Rendez-vous</h3>
  {lastRdv && lastRdv.date_rdv ? (
    <div className="rdv-item">
      <div className="rdv-date">
        <strong>Date :</strong> {new Date(lastRdv.date_rdv).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}
      </div>
      {lastRdv.heure && (
        <div className="rdv-time">
          <strong>Heure :</strong> {lastRdv.heure}
        </div>
      )}
      {lastRdv.nom_medecin && (
        <div className="rdv-doctor">
          <strong>Médecin :</strong> Dr. {lastRdv.nom_medecin}
        </div>
      )}
      {lastRdv.motif && (
        <div className="rdv-motif">
          <strong>Motif :</strong> {lastRdv.motif}
        </div>
      )}
      {lastRdv.statut && (
        <div className={`rdv-statut statut-${lastRdv.statut.toLowerCase().replace(' ', '-')}`}>
          <strong>Statut :</strong> {lastRdv.statut}
        </div>
      )}
    </div>
  ) : (
    <div className="rdv-empty">
      <p>Aucun rendez-vous enregistré</p>
    </div>
  )}
```

## Bénéfices des Changements

1. **Fiabilité améliorée:** Timeout augmenté et gestion d'erreur robuste
2. **Meilleure cohérence:** Formatage uniforme des réponses API
3. **Expérience utilisateur améliorée:** Affichage plus complet des informations du RDV
4. **Débogage facilité:** Logging des erreurs pour diagnostic rapide
5. **Compatibilité maintenue:** Support des anciennes et nouvelles structures de données

## Testing Recommandé

1. Tester la récupération du dernier RDV pour plusieurs patients
2. Vérifier l'affichage correct sur PatientsList (colonne "Dernier RDV")
3. Vérifier l'affichage détaillé sur PatientDetail
4. Tester avec des patients sans RDV
5. Tester les délais réseau longs (vérifier le timeout de 5s)

## Notes Techniques

- Le format de date stocké en base doit être compatible avec `new Date()` en JavaScript
- Les statuts de RDV attendus: "En attente", "Confirmé", "Terminé", "Annulé"
- Les classes CSS pour les statuts suivent le pattern `statut-{statut.toLowerCase().replace(' ', '-')}`
