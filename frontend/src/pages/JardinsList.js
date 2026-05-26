import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Spinner, Alert, Table, Modal } from 'react-bootstrap';
import { jardinService } from '../services/api';
import { useAuth } from '../services/AuthContext';

const JardinsList = () => {
  const { currentUser, hasRole } = useAuth();
  const isAdmin = hasRole('admin');
  const isGardener = hasRole('garden') || isAdmin;

  const [jardins, setJardins] = useState([]);
  const [filteredJardins, setFilteredJardins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [villeFilter, setVilleFilter] = useState('');
  const [villes, setVilles] = useState([]);
  
  // États pour la création/modification de jardin
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [newJardin, setNewJardin] = useState({
    nomJardin: '',
    adresse: '',
    ville: '',
    superficie: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchJardins();
  }, []);

  useEffect(() => {
    if (villeFilter) {
      setFilteredJardins(jardins.filter(jardin => jardin.ville === villeFilter));
    } else {
      setFilteredJardins(jardins);
    }
  }, [jardins, villeFilter]);

  useEffect(() => {
    const uniqueVilles = [...new Set(jardins.map(jardin => jardin.ville))];
    setVilles(uniqueVilles);
  }, [jardins]);

  const fetchJardins = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await jardinService.getAll();
      setJardins(response.data);
      setFilteredJardins(response.data);
    } catch (err) {
      console.error('Error fetching jardins:', err);
      setError('Impossible de récupérer la liste des jardins. Veuillez réessayer plus tard.');
    } finally {
      setLoading(false);
    }
  };

  const handleVilleChange = (e) => {
    setVilleFilter(e.target.value);
  };

  const clearFilter = () => {
    setVilleFilter('');
  };

  const handleShowModal = () => {
    setIsEditing(false);
    setEditId(null);
    setNewJardin({ nomJardin: '', adresse: '', ville: '', superficie: '' });
    setShowModal(true);
    setFormErrors({});
    setError('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setNewJardin({ nomJardin: '', adresse: '', ville: '', superficie: '' });
  };

  const handleEditClick = (jardin) => {
    setIsEditing(true);
    setEditId(jardin.NumJ);
    setNewJardin({
      nomJardin: jardin.nomJardin,
      adresse: jardin.adresse,
      ville: jardin.ville,
      superficie: jardin.superficie
    });
    setShowModal(true);
    setFormErrors({});
    setError('');
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce jardin ?')) {
      try {
        await jardinService.delete(id);
        fetchJardins();
        setSuccess('Jardin supprimé avec succès !');
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        console.error('Error deleting jardin:', err);
        setError('Erreur lors de la suppression. Veuillez réessayer.');
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewJardin({ ...newJardin, [name]: value });
    if (formErrors[name]) {
      setFormErrors({ ...formErrors, [name]: '' });
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!newJardin.nomJardin.trim()) errors.nomJardin = 'Le nom du jardin est requis';
    if (!newJardin.adresse.trim())   errors.adresse   = 'L\'adresse est requise';
    if (!newJardin.ville.trim())     errors.ville     = 'La ville est requise';
    if (!newJardin.superficie || isNaN(newJardin.superficie) || parseFloat(newJardin.superficie) <= 0) {
      errors.superficie = 'La superficie doit être un nombre positif';
    }
    return errors;
  };

  const handleCreateJardin = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    try {
      setSubmitting(true);
      setError('');
      
      const jardinData = { ...newJardin, superficie: parseFloat(newJardin.superficie) };
      
      if (isEditing) {
        await jardinService.update(editId, jardinData);
        setSuccess('Jardin modifié avec succès !');
      } else {
        await jardinService.create(jardinData);
        setSuccess('Jardin créé avec succès !');
      }
      
      handleCloseModal();
      fetchJardins();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error saving jardin:', err);
      setError(err.response?.data?.message || 'Erreur lors de la sauvegarde du jardin. Veuillez réessayer.');
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Determine if the current user owns this garden.
   */
  const isOwner = (jardin) => isAdmin || (currentUser && jardin.user_id === currentUser.id);

  if (loading) {
    return (
      <Container className="d-flex justify-content-center mt-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Chargement...</span>
        </Spinner>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Les Jardins</h2>
        {/* "Add garden" only for gardeners */}
        {isGardener && (
          <Button variant="success" onClick={handleShowModal} id="btn-ajouter-jardin">
            <i className="bi bi-plus-circle me-2"></i>Ajouter un jardin
          </Button>
        )}
      </div>
      
      {error   && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      
      {/* City filter */}
      <Card className="mb-4">
        <Card.Body>
          <Card.Title>Filtrer par ville</Card.Title>
          <Row className="align-items-end">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Ville</Form.Label>
                <Form.Select value={villeFilter} onChange={handleVilleChange}>
                  <option value="">Toutes les villes</option>
                  {villes.map((ville, index) => (
                    <option key={index} value={ville}>{ville}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Button variant="secondary" onClick={clearFilter} className="w-100">
                Réinitialiser
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      
      {filteredJardins.length === 0 ? (
        <Alert variant="info">
          {villeFilter
            ? `Aucun jardin trouvé dans la ville "${villeFilter}".`
            : isGardener
              ? "Vous n'avez pas encore de jardins. Cliquez sur 'Ajouter un jardin' pour commencer !"
              : "Aucun jardin disponible pour le moment."}
        </Alert>
      ) : (
        <div className="table-responsive bg-white rounded-3 shadow-sm">
          <Table hover className="premium-table">
            <thead>
            <tr>
              <th>Nom du jardin</th>
              <th>Adresse</th>
              <th>Ville</th>
              <th>Superficie (m²)</th>
              <th>Propriétaire</th>
              {/* Actions column: only shown to gardeners */}
              {isGardener && <th className="text-center">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredJardins.map(jardin => (
              <tr key={jardin.NumJ}>
                <td className="align-middle">{jardin.nomJardin}</td>
                <td className="align-middle">{jardin.adresse}</td>
                <td className="align-middle">{jardin.ville}</td>
                <td className="align-middle">{jardin.superficie}</td>
                <td className="align-middle">{jardin.user ? jardin.user.name : 'Inconnu'}</td>
                {isGardener && (
                  <td className="align-middle">
                    {isOwner(jardin) ? (
                      <div className="d-flex justify-content-center gap-2">
                        <button
                          className="btn-action btn-action-edit"
                          title="Modifier"
                          onClick={() => handleEditClick(jardin)}
                          id={`btn-edit-jardin-${jardin.NumJ}`}
                        >
                          <strong style={{fontSize: '1.1rem'}}>M</strong>
                        </button>
                        <button
                          className="btn-action btn-action-delete"
                          title="Supprimer"
                          onClick={() => handleDeleteClick(jardin.NumJ)}
                          id={`btn-delete-jardin-${jardin.NumJ}`}
                        >
                          <strong style={{fontSize: '1.1rem'}}>S</strong>
                        </button>
                      </div>
                    ) : (
                      <span className="text-muted small d-block text-center">Lecture seule</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </Table>
        </div>
      )}
      
      {/* Modal pour créer/modifier un jardin */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>{isEditing ? 'Modifier le jardin' : 'Ajouter un nouveau jardin'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleCreateJardin}>
            <Form.Group className="mb-3">
              <Form.Label>Nom du jardin</Form.Label>
              <Form.Control
                type="text"
                name="nomJardin"
                value={newJardin.nomJardin}
                onChange={handleInputChange}
                isInvalid={!!formErrors.nomJardin}
              />
              <Form.Control.Feedback type="invalid">{formErrors.nomJardin}</Form.Control.Feedback>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Adresse</Form.Label>
              <Form.Control
                type="text"
                name="adresse"
                value={newJardin.adresse}
                onChange={handleInputChange}
                isInvalid={!!formErrors.adresse}
              />
              <Form.Control.Feedback type="invalid">{formErrors.adresse}</Form.Control.Feedback>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Ville</Form.Label>
              <Form.Control
                type="text"
                name="ville"
                value={newJardin.ville}
                onChange={handleInputChange}
                isInvalid={!!formErrors.ville}
              />
              <Form.Control.Feedback type="invalid">{formErrors.ville}</Form.Control.Feedback>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Superficie (m²)</Form.Label>
              <Form.Control
                type="number"
                name="superficie"
                value={newJardin.superficie}
                onChange={handleInputChange}
                isInvalid={!!formErrors.superficie}
                min="0"
                step="0.01"
              />
              <Form.Control.Feedback type="invalid">{formErrors.superficie}</Form.Control.Feedback>
            </Form.Group>
            
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={handleCloseModal}>Annuler</Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Sauvegarde...' : (isEditing ? 'Modifier le jardin' : 'Créer le jardin')}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default JardinsList;