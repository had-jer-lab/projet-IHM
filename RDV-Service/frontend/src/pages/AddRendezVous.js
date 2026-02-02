import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { rdvAPI, externalAPI } from '../services/api';

function AddRendezVous({ config }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [patients, setPatients] = useState([]);
  const [medecins, setMedecins] = useState([]);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    id_patient: '',
    nom_patient: '',
    id_medecin: '',
    nom_medecin: '',
    date_rdv: '',
    heure: '',
    motif: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Check if patient_id is passed in query params and pre-fill
    const patientId = searchParams.get('patient_id');
    const patientName = searchParams.get('patient_name');
    
    if (patientId && patientName && patients.length > 0) {
      const patient = patients.find(p => (p.id || p.id_patient) === patientId);
      if (patient) {
        setFormData({
          ...formData,
          id_patient: patientId,
          nom_patient: patientName.replace('%20', ' ')
        });
      }
    }
  }, [patients]);

  const loadData = async () => {
    try {
      const patientsData = await rdvAPI.getPatients();
      console.log('Patients loaded:', patientsData);
      setPatients(patientsData);
    } catch (err) {
      console.error('Failed to load patients:', err);
    }
    
    try {
      const doctorsData = await rdvAPI.getDoctors();
      console.log('Doctors loaded:', doctorsData);
      // Ensure it's an array
      const doctorsList = Array.isArray(doctorsData) ? doctorsData : [];
      setMedecins(doctorsList);
    } catch (err) {
      console.error('Failed to load doctors:', err);
    }
  };

  const handlePatientChange = (e) => {
    const selectedId = e.target.value;
    const patient = patients.find(p => (p.id || p.id_patient) === selectedId);
    
    if (patient) {
      setFormData({
        ...formData,
        id_patient: selectedId,
        nom_patient: `${patient.prenom || patient.first_name} ${patient.nom || patient.last_name}`
      });
    }
  };

  const handleMedecinChange = (e) => {
    const selectedId = e.target.value;
    console.log('Selected doctor ID:', selectedId);
    console.log('Available doctors:', medecins);
    
    const medecin = medecins.find(m => String(m.id) === String(selectedId));
    console.log('Found doctor:', medecin);
    
    if (medecin) {
      const nomMedecin = medecin.nom_complet || medecin.name || `Dr. ${medecin.nom || medecin.prenom || ''}`;
      console.log('Setting doctor:', { id: selectedId, nom: nomMedecin });
      setFormData({
        ...formData,
        id_medecin: selectedId,
        nom_medecin: nomMedecin
      });
    } else {
      console.warn('Doctor not found with ID:', selectedId);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.id_patient) {
      setError('Veuillez sélectionner un patient');
      return;
    }

    if (!formData.nom_patient) {
      setError('Le nom du patient est vide');
      return;
    }

    try {
      await rdvAPI.create(formData);
      navigate('/rdv');
    } catch (err) {
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError('Erreur lors de la création du rendez-vous');
      }
      console.error(err);
    }
  };

  return (
    <div className="page-container">
      <h1>Gestion des Rendez-vous</h1>

      <div className="card">
        <h2>Ajouter un Rendez-vous</h2>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <h3>Informations du Rendez-vous</h3>

          <label>Date du rendez-vous *</label>
          <input
            type="date"
            value={formData.date_rdv}
            onChange={(e) => setFormData({ ...formData, date_rdv: e.target.value })}
            required
          />

          <label>Heure *</label>
          <input
            type="time"
            value={formData.heure}
            onChange={(e) => setFormData({ ...formData, heure: e.target.value })}
            required
          />

          <label>Motif *</label>
          <input
            type="text"
            value={formData.motif}
            onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
            required
          />

          <h3>Sélectionner le Patient</h3>

          <label>Patient *</label>
          <select
            value={formData.id_patient}
            onChange={handlePatientChange}
            required
          >
            <option value="">-- Sélectionnez un patient --</option>
            {patients.length === 0 ? (
              <option value="" disabled style={{ color: 'red' }}>
                Aucun patient trouvé (vérifiez le serveur)
              </option>
            ) : (
              patients.map(patient => (
                <option key={patient.id || patient.id_patient} value={patient.id || patient.id_patient}>
                  {patient.prenom || patient.first_name} {patient.nom || patient.last_name} ({patient.telephone})
                </option>
              ))
            )}
          </select>

          <h3>Sélectionner le Médecin</h3>

          <label>Médecin</label>
          <select
            value={formData.id_medecin}
            onChange={handleMedecinChange}
          >
            <option value="">-- Sélectionnez un médecin --</option>
            {medecins.length === 0 ? (
              <option value="" disabled style={{ color: 'red' }}>
                Aucun médecin trouvé (vérifiez le serveur)
              </option>
            ) : (
              medecins.map(medecin => (
                <option key={medecin.id} value={medecin.id}>
                  Dr. {medecin.nom_complet || medecin.name}
                </option>
              ))
            )}
          </select>

          <div className="form-actions">
            <button type="button" onClick={() => navigate('/rdv')} className="button-secondary">
              Annuler
            </button>
            <button type="submit" className="button">
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddRendezVous;