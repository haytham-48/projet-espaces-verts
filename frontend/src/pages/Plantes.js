import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Alert, Spinner, Table, Button, Modal, Form } from 'react-bootstrap';
import { planteService } from '../services/api';
import { useAuth } from '../services/AuthContext';

const Plantes = () => {
  const [plantes, setPlantes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Add/edit modal state
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({ NomP: '', origine: '', prix: '' });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { currentUser, hasRole } = useAuth();
  const isAdmin = hasRole('admin');
  const isPlantManager = hasRole('plant') || isAdmin;

  useEffect(() => {
    fetchPlantes();
  }, []);

  const fetchPlantes = async () => {
    try {
      setLoading(true);
      const response = await planteService.getAll();
      setPlantes(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching plantes:', err);
      setError('Erreur lors du chargement du catalogue des plantes.');
    } finally {
      setLoading(false);
    }
  };

  const isOwner = (plante) => isAdmin || (currentUser && plante.user_id === currentUser.id);

  // --- Add modal ---
  const handleShowAdd = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({ NomP: '', origine: '', prix: '' });
    setFormErrors({});
    setShowModal(true);
  };

  // --- Edit modal ---
  const handleShowEdit = (plante) => {
    setIsEditing(true);
    setEditId(plante.NumP);
    setFormData({ NomP: plante.NomP, origine: plante.origine, prix: String(plante.prix) });
    setFormErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({ NomP: '', origine: '', prix: '' });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (formErrors[name]) setFormErrors({ ...formErrors, [name]: '' });
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.NomP.trim())    errors.NomP    = 'Le nom de la plante est requis';
    if (!formData.origine.trim()) errors.origine = 'L\'origine est requise';
    if (!formData.prix || isNaN(formData.prix) || parseFloat(formData.prix) <= 0) {
      errors.prix = 'Le prix doit être un nombre positif';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const payload = { ...formData, prix: parseFloat(formData.prix) };

    try {
      setSubmitting(true);
      setError('');
      if (isEditing) {
        await planteService.update(editId, payload);
        setSuccess('Plante mise à jour avec succès !');
      } else {
        await planteService.create(payload);
        setSuccess('Plante ajoutée au catalogue avec succès !');
      }
      handleCloseModal();
      fetchPlantes();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error saving plante:', err);
      setError(err.response?.data?.message || 'Erreur lors de la sauvegarde de la plante.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Voulez-vous vraiment supprimer cette plante ?')) {
      try {
        await planteService.delete(id);
        fetchPlantes();
        setSuccess('Plante supprimée avec succès !');
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors de la suppression de la plante.');
      }
    }
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Chargement...</span>
        </Spinner>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row className="mb-4 align-items-center">
        <Col>
          <h2>Catalogue de Plantes</h2>
          <p className="text-muted">
            {isPlantManager
              ? 'Gérez vos plantes et consultez le catalogue complet.'
              : 'Explorez toutes les plantes disponibles dans notre catalogue.'}
          </p>
        </Col>
        <Col xs="auto">
          {/* Add button only for plant managers */}
          {isPlantManager && (
            <Button variant="success" onClick={handleShowAdd} id="btn-ajouter-plante">
              + Ajouter une Plante
            </Button>
          )}
        </Col>
      </Row>

      {error   && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Row>
        <Col>
          <Card>
            <Card.Body>
              {plantes.length === 0 && !error ? (
                <Alert variant="info">Aucune plante trouvée dans le catalogue.</Alert>
              ) : (
                <div className="table-responsive bg-white rounded-3 shadow-sm">
                  <Table hover className="premium-table">
                    <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nom de la Plante</th>
                      <th>Origine</th>
                      <th>Prix (MAD)</th>
                      <th>Créé par</th>
                      {/* Actions column only shown to plant managers */}
                      {isPlantManager && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {plantes.map((plante) => (
                      <tr key={plante.NumP}>
                        <td>{plante.NumP}</td>
                        <td><strong>{plante.NomP}</strong></td>
                        <td>{plante.origine || 'Non spécifiée'}</td>
                        <td>{plante.prix} MAD</td>
                        <td>{plante.user ? plante.user.name : 'Inconnu'}</td>
                        {isPlantManager && (
                          <td>
                            {isOwner(plante) ? (
                              <div className="d-flex gap-2">
                                <button
                                  className="btn-action btn-action-edit"
                                  title="Modifier"
                                  id={`btn-edit-plante-${plante.NumP}`}
                                  onClick={() => handleShowEdit(plante)}
                                >
                                  <strong style={{fontSize: '1.1rem'}}>M</strong>
                                </button>
                                <button
                                  className="btn-action btn-action-delete"
                                  title="Supprimer"
                                  id={`btn-delete-plante-${plante.NumP}`}
                                  onClick={() => handleDelete(plante.NumP)}
                                >
                                  <strong style={{fontSize: '1.1rem'}}>S</strong>
                                </button>
                              </div>
                            ) : (
                              <span className="text-muted small">Consultation uniquement</span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Add / Edit Modal */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>{isEditing ? 'Modifier la plante' : 'Ajouter une nouvelle plante'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Nom de la plante</Form.Label>
              <Form.Control
                type="text"
                name="NomP"
                value={formData.NomP}
                onChange={handleInputChange}
                isInvalid={!!formErrors.NomP}
              />
              <Form.Control.Feedback type="invalid">{formErrors.NomP}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Origine</Form.Label>
              <Form.Control
                type="text"
                name="origine"
                value={formData.origine}
                onChange={handleInputChange}
                isInvalid={!!formErrors.origine}
              />
              <Form.Control.Feedback type="invalid">{formErrors.origine}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Prix (MAD)</Form.Label>
              <Form.Control
                type="number"
                name="prix"
                value={formData.prix}
                onChange={handleInputChange}
                isInvalid={!!formErrors.prix}
                min="0"
                step="0.01"
              />
              <Form.Control.Feedback type="invalid">{formErrors.prix}</Form.Control.Feedback>
            </Form.Group>

            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={handleCloseModal}>Annuler</Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Sauvegarde...' : (isEditing ? 'Enregistrer' : 'Créer la plante')}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Plantes;
