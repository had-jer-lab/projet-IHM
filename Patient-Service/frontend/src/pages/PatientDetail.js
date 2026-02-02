import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { patientsAPI, observationsAPI, ordonnancesAPI } from '../services/api';

function PatientDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastRdv, setLastRdv] = useState(null);
  const [age, setAge] = useState(0);
  const [newObservation, setNewObservation] = useState('');

  // Local user from localStorage for fallback display
  const localUser = (() => {
    try {
      const raw = localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  })();

  useEffect(() => {
    loadPatient();
    loadLastRdv();
  }, [id]);

  const loadPatient = async () => {
    try {
      const response = await patientsAPI.getById(id);
      setPatient(response.data);
      calculateAge(response.data.date_naissance);
    } catch (err) {
      if (err.response && err.response.status === 403) {
        setError("Accès non autorisé : vous n'avez pas la permission de consulter ce dossier");
      } else {
        setError('Erreur lors du chargement du patient');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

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

  const calculateAge = (dateNaissance) => {
    const birthDate = new Date(dateNaissance);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    setAge(age);
  };

  const handleAddObservation = async (e) => {
    e.preventDefault();
    if (!newObservation.trim()) return;

    try {
      // include auteur_name from localStorage user if available
      let auteur_name = null;
      try {
        const raw = localStorage.getItem('user');
        if (raw) {
          const user = JSON.parse(raw);
          auteur_name = user?.name || user?.nom || null;
        }
      } catch (e) { /* ignore */ }

      await observationsAPI.create(id, { texte: newObservation, auteur_name });
      setNewObservation('');
      loadPatient();
    } catch (err) {
      alert('Erreur lors de l\'ajout de l\'observation');
      console.error(err);
    }
  };

  const handleDownloadPDF = async (ordId) => {
    try {
      const response = await ordonnancesAPI.getPDF(id, ordId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Ordonnance_${patient.nom}_${ordId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Erreur lors du téléchargement du PDF');
      console.error(err);
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!patient) return <div className="error">Patient non trouvé</div>;

  return (
    <div className="patient-detail-container">
      {/* Header */}
      <div className="patient-header">
        <div className="patient-info">
          <img
            src={patient.photo ? `/api/patients/${patient.id}/photo` : '/uploads/default.jpg'}
            className="patient-photo"
            alt={`${patient.prenom} ${patient.nom}`}
            onError={(e) => { e.target.src = '/uploads/default.jpg'; }}
          />
          <div>
            <h1>{patient.prenom} {patient.nom}</h1>
            <p><strong>{age} ans</strong> • {patient.sexe} • Groupe sanguin : <strong>{patient.groupe_sanguin}</strong></p>
            <p>Adresse : {patient.adresse}</p>
            <p>Téléphone : {patient.telephone} • Email : {patient.email || 'Non renseigné'}</p>
          </div>
        </div>
        <div className="header-actions">
          <Link to={`/patients/edit/${patient.id}`} className="btn-primary">
            Modifier
          </Link>
          <button onClick={() => navigate('/patients')} className="btn-secondary">
            Retour à la liste
          </button>
        </div>
      </div>

      {/* 3 Cards Grid */}
      <div className="grid-3">
        {/* Antécédents */}
        <div className="card">
          <h3>Antécédents Médicaux</h3>
          <strong>Allergies :</strong><br />
          {patient.allergies ? (
            <span className="tag allergy">{patient.allergies}</span>
          ) : (
            <span style={{ color: '#28a745' }}>Aucune allergie connue</span>
          )}
          <br /><br />
          <strong>Maladies chroniques :</strong><br />
          {patient.maladies ? (
            patient.maladies.split(', ').map((m, i) => (
              <div key={i}>{m}</div>
            ))
          ) : (
            'Aucune'
          )}
        </div>

        {/* Médecin Traitant */}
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
          <a
            href={`http://localhost:3003/rdv/add?patient_id=${patient.id}&patient_name=${patient.prenom}%20${patient.nom}`}
            className="btn-rdv-small"
            target="_blank"
            rel="noopener noreferrer"
          >
            Nouveau RDV
          </a>
        </div>

        {/* Nouvelle Observation */}
        <div className="card">
          <h3>Nouvelle Observation</h3>
          <form onSubmit={handleAddObservation}>
            <textarea
              placeholder="Écrivez votre observation clinique..."
              rows="3"
              value={newObservation}
              onChange={(e) => setNewObservation(e.target.value)}
              required
            />
            <br /><br />
            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              Ajouter Observation
            </button>
          </form>
        </div>
      </div>

      {/* Ordonnance Section */}
      <div className="card full-width">
        <h3>Nouvelle Ordonnance</h3>
        <div style={{ textAlign: 'center', marginTop: '25px' }}>
          <Link to={`/patients/${patient.id}/ordonnance`} className="btn-primary btn-full">
            Créer Ordonnance Complète
          </Link>
        </div>
      </div>

      {/* Timeline Observations */}
      <div className="card full-width" style={{ marginTop: '30px' }}>
        <h3>Suivi Clinique</h3>
        {patient.observations && patient.observations.length > 0 ? (
          <div className="timeline">
            {patient.observations
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .map(obs => (
                <div key={obs.id} className="timeline-item">
                  <div className="timeline-date">{obs.date}</div>
                  <div className="timeline-content">
                    <p>{obs.texte}</p>
                    <small>par {obs.auteur_name ? `Dr. ${obs.auteur_name}` : (obs.auteur_id ? (localUser && obs.auteur_id === localUser.id ? `Dr. ${localUser.name || localUser.nom}` : `Dr. ${obs.auteur_id}`) : (localUser ? `Dr. ${localUser.name || localUser.nom}` : 'Inconnu'))}</small>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <p style={{ textAlign: 'center', color: '#999', padding: '40px', fontStyle: 'italic' }}>
            Aucune observation pour le moment.
          </p>
        )}
      </div>

      {/* Tableau Ordonnances */}
      <div className="card full-width" style={{ marginTop: '30px' }}>
        <h3>Ordonnances</h3>
        {patient.ordonnances && patient.ordonnances.length > 0 ? (
          <table className="ordonnances-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Date</th>
                <th>Médicaments</th>
                <th>Médecin</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {patient.ordonnances
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map(ord => (
                  <tr key={ord.id}>
                    <td style={{ fontWeight: '600', color: '#007bff' }}>{ord.id}</td>
                    <td>{ord.date}</td>
                    <td style={{ whiteSpace: 'pre-line', fontSize: '0.9em', maxWidth: '400px' }}>
                      {ord.medicaments.substring(0, 100)}...
                    </td>
                    <td>{ord.auteur_name ? `Dr. ${ord.auteur_name}` : (ord.auteur_id ? (localUser && ord.auteur_id === localUser.id ? `Dr. ${localUser.name || localUser.nom}` : `Dr. ${ord.auteur_id}`) : (localUser ? `Dr. ${localUser.name || localUser.nom}` : ''))}</td>
                    <td>
                      <button
                        onClick={() => handleDownloadPDF(ord.id)}
                        className="btn-small"
                      >
                        📄 PDF
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          <p style={{ textAlign: 'center', color: '#999', padding: '40px', fontStyle: 'italic' }}>
            Aucune ordonnance enregistrée.
          </p>
        )}
      </div>
    </div>
  );
}

export default PatientDetail;