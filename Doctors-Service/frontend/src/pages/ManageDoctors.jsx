import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Loader, Users, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../config';

function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadDoctors();
  }, []);

  const loadDoctors = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${API_URL}/doctors`);
      setDoctors(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError('Erreur lors du chargement des médecins');
      console.error('Error loading doctors:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (doctorId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce médecin?')) {
      try {
        await axios.delete(`${API_URL}/doctors/${doctorId}`);
        setSuccess('Médecin supprimé avec succès');
        loadDoctors();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError('Erreur lors de la suppression du médecin');
        console.error('Error deleting doctor:', err);
      }
    }
  };

  const handleAddDoctor = () => {
    navigate('/doctor/add');
  };

  const handleEditDoctor = (doctorId) => {
    navigate(`/doctor/edit/${doctorId}`);
  };

  return (
    <div className="min-h-screen p-8" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%)' }}>
      <style>{`
        .doctor-card {
          background: white;
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 16px;
          border: 1px solid rgba(226, 232, 240, 0.6);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .doctor-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
          border-color: #06b6d4;
        }

        .doctor-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .doctor-name {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
        }

        .doctor-specialty {
          font-size: 14px;
          color: #64748b;
        }

        .doctor-details {
          display: flex;
          gap: 24px;
          margin-top: 8px;
          font-size: 13px;
          color: #94a3b8;
        }

        .doctor-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          background: linear-gradient(135deg, #ecfeff 0%, #cffafe 100%);
          border-radius: 20px;
          border: 1px solid #a5f3fc;
          color: #0891b2;
          font-size: 13px;
          font-weight: 600;
        }

        .doctor-actions {
          display: flex;
          gap: 12px;
          margin-left: 20px;
        }

        .btn {
          padding: 10px 16px;
          border-radius: 8px;
          border: none;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .btn-edit {
          background: linear-gradient(135deg, #0891b2 0%, #06b6d4 100%);
          color: white;
          box-shadow: 0 2px 8px rgba(6, 182, 212, 0.25);
        }

        .btn-edit:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(6, 182, 212, 0.35);
        }

        .btn-delete {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          box-shadow: 0 2px 8px rgba(239, 68, 68, 0.25);
        }

        .btn-delete:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.35);
        }

        .btn-add {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          padding: 12px 24px;
          font-size: 15px;
          box-shadow: 0 2px 8px rgba(16, 185, 129, 0.25);
        }

        .btn-add:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.35);
        }

        .page-header {
          background: white;
          border-radius: 20px;
          padding: 32px;
          margin-bottom: 32px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
          border: 1px solid rgba(226, 232, 240, 0.6);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .header-title {
          font-size: 36px;
          font-weight: 900;
          background: linear-gradient(135deg, #0891b2 0%, #06b6d4 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .doctors-count {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
          color: white;
          padding: 8px 20px;
          border-radius: 20px;
          font-size: 16px;
          font-weight: 700;
          box-shadow: 0 4px 12px rgba(6, 182, 212, 0.25);
        }

        .empty-state {
          background: white;
          border-radius: 20px;
          padding: 80px 40px;
          text-align: center;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
          border: 2px dashed #cbd5e1;
        }

        .empty-state-icon {
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
        }

        .alert {
          padding: 16px 20px;
          border-radius: 12px;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          animation: slideIn 0.3s ease-out;
        }

        .alert-error {
          background: linear-gradient(135deg, #fecaca 0%, #fca5a5 100%);
          color: #991b1b;
          border: 1px solid #fca5a5;
        }

        .alert-success {
          background: linear-gradient(135deg, #86efac 0%, #6ee7b7 100%);
          color: #166534;
          border: 1px solid #6ee7b7;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .spinner {
          animation: spin 1s linear infinite;
        }
      `}</style>

      <div className="page-header">
        <h1 className="header-title">
          <Users size={40} style={{ color: '#06b6d4' }} />
          Gestion des Médecins
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span className="doctors-count">
            <Users size={18} />
            {doctors.length} Médecin{doctors.length !== 1 ? 's' : ''}
          </span>
          <button 
            className="btn btn-add"
            onClick={handleAddDoctor}
          >
            <Plus size={20} />
            Ajouter un Médecin
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      <div style={{ 
        background: 'white', 
        borderRadius: '20px', 
        padding: '32px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
        border: '1px solid rgba(226, 232, 240, 0.6)'
      }}>
        {loading ? (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '300px',
            gap: '12px',
            color: '#06b6d4'
          }}>
            <Loader size={24} className="spinner" />
            <span style={{ fontSize: '16px', fontWeight: '600' }}>Chargement...</span>
          </div>
        ) : doctors.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Users size={40} style={{ color: '#94a3b8' }} />
            </div>
            <h3 style={{ 
              fontSize: '20px', 
              fontWeight: '700', 
              color: '#475569',
              marginBottom: '8px'
            }}>
              Aucun médecin enregistré
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '15px', marginBottom: '24px' }}>
              Il n'y a pas de médecins dans le système. Cliquez sur le bouton ci-dessus pour en ajouter un.
            </p>
            <button 
              className="btn btn-add"
              onClick={handleAddDoctor}
              style={{ margin: '0 auto' }}
            >
              <Plus size={20} />
              Ajouter le premier Médecin
            </button>
          </div>
        ) : (
          doctors.map((doctor) => (
            <div key={doctor.id} className="doctor-card">
              <div className="doctor-info">
                <div className="doctor-name">{doctor.name || 'Dr. Sans Nom'}</div>
                <div className="doctor-specialty">{doctor.speciality || 'Spécialité non spécifiée'}</div>
                <div className="doctor-details">
                  <span>👥 {doctor.patients || 0} patient{(doctor.patients || 0) !== 1 ? 's' : ''}</span>
                  <span className="doctor-status">
                    {doctor.status || 'Inconnu'}
                  </span>
                </div>
              </div>
              <div className="doctor-actions">
                <button 
                  className="btn btn-edit"
                  onClick={() => handleEditDoctor(doctor.id)}
                  title="Modifier"
                >
                  <Edit size={18} />
                  Modifier
                </button>
                <button 
                  className="btn btn-delete"
                  onClick={() => handleDelete(doctor.id)}
                  title="Supprimer"
                >
                  <Trash2 size={18} />
                  Supprimer
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ManageDoctors;