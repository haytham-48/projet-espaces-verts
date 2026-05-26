import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, Table, Alert, Spinner, Modal } from 'react-bootstrap';
import { jardinService, planteService, contenuService } from '../services/api';
import { useAuth } from '../services/AuthContext';

const GestionJardins = () => {
  const { currentUser, hasRole } = useAuth();
  const isAdmin = hasRole('admin');
  const isGardener     = hasRole('garden') || isAdmin;
  const isPlantManager = hasRole('plant') || isAdmin;

  // Data sources
  const [jardins, setJardins] = useState([]);
  const [plantes, setPlantes] = useState([]);
  
  // Selected garden and its plant assignments
  const [selectedJardin, setSelectedJardin] = useState('');
  const [contenus, setContenus] = useState([]);
  
  // Add plant-to-garden form
  const [newPlante, setNewPlante] = useState({ plante_id: '', quantite: 1 });
  
  // Add plant to catalogue modal
  const [showPlanteModal, setShowPlanteModal] = useState(false);
  const [newPlanteData, setNewPlanteData] = useState({ NomP: '', origine: '', prix: '' });
  const [planteFormErrors, setPlanteFormErrors] = useState({});
  const [submittingPlante, setSubmittingPlante] = useState(false);

  // Add garden modal
  const [showJardinModal, setShowJardinModal] = useState(false);
  const [isEditingJardin, setIsEditingJardin] = useState(false);
  const [editJardinId, setEditJardinId] = useState(null);
  const [jardinFormData, setJardinFormData] = useState({ nomJardin: '', adresse: '', ville: '', superficie: '' });
  const [jardinFormErrors, setJardinFormErrors] = useState({});
  const [submittingJardin, setSubmittingJardin] = useState(false);

  // Loading and feedback states
  const [loadingJardins, setLoadingJardins] = useState(true);
  const [loadingPlantes, setLoadingPlantes] = useState(true);
  const [loadingContenus, setLoadingContenus] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    fetchJardins();
    fetchPlantes();
  }, []);

  useEffect(() => {
    if (selectedJardin) {
      fetchContenus(selectedJardin);
    } else {
      setContenus([]);
    }
  }, [selectedJardin]);

  const fetchJardins = async () => {
    try {
      setLoadingJardins(true);
      const response = await jardinService.getAll();
      // Only show gardens owned by the current user, UNLESS they are an admin
      const isAdmin = currentUser && currentUser.role && currentUser.role.includes('admin');
      const myJardins = isAdmin ? response.data : response.data.filter(j => j.user_id === currentUser.id);
      setJardins(myJardins);
    } catch (err) {
      console.error('Error fetching jardins:', err);
      setError('Impossible de récupérer la liste des jardins.');
    } finally {
      setLoadingJardins(false);
    }
  };

  const fetchPlantes = async () => {
    try {
      setLoadingPlantes(true);
      const response = await planteService.getAll();
      setPlantes(response.data);
    } catch (err) {
      console.error('Error fetching plantes:', err);
      setError('Impossible de récupérer la liste des plantes.');
    } finally {
      setLoadingPlantes(false);
    }
  };

  const fetchContenus = async (jardinId) => {
    try {
      setLoadingContenus(true);
      setError('');
      const response = await contenuService.getByJardin(jardinId);
      setContenus(response.data);
    } catch (err) {
      console.error('Error fetching contenus:', err);
      setError('Impossible de récupérer la composition du jardin.');
      setContenus([]);
    } finally {
      setLoadingContenus(false);
    }
  };

  const handleJardinChange = (e) => {
    setSelectedJardin(e.target.value);
    setSuccess('');
    setNewPlante({ plante_id: '', quantite: 1 });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setNewPlante({ ...newPlante, [name]: value });
  };

  // --- Assign plant to garden ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!newPlante.plante_id) {
      setError('Veuillez sélectionner une plante.');
      return;
    }
    if (newPlante.quantite < 1) {
      setError('La quantité doit être au moins 1.');
      return;
    }
    
    try {
      setSubmitting(true);
      setError('');
      setSuccess('');
      
      const today = new Date().toISOString().split('T')[0];
      
      await contenuService.create({
        jardin_id: selectedJardin,
        plante_id: newPlante.plante_id,
        quantite: newPlante.quantite,
        date_plantation: today
      });
      
      setNewPlante({ plante_id: '', quantite: 1 });
      fetchContenus(selectedJardin);
      setSuccess('Plante ajoutée avec succès.');
    } catch (err) {
      console.error('Error adding plante:', err);
      setError(err.response?.data?.message || 'Erreur lors de l\'ajout de la plante.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (contenuId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette plante du jardin ?')) {
      try {
        setError('');
        setSuccess('');
        await contenuService.delete(contenuId);
        fetchContenus(selectedJardin);
        setSuccess('Plante supprimée avec succès.');
      } catch (err) {
        console.error('Error deleting plante:', err);
        setError(err.response?.data?.message || 'Erreur lors de la suppression de la plante.');
      }
    }
  };

  // --- Add plante au catalogue modal ---
  const handleShowPlanteModal = () => {
    setShowPlanteModal(true);
    setPlanteFormErrors({});
    setError('');
  };

  const handleClosePlanteModal = () => {
    setShowPlanteModal(false);
    setNewPlanteData({ NomP: '', origine: '', prix: '' });
  };

  const handlePlanteInputChange = (e) => {
    const { name, value } = e.target;
    setNewPlanteData({ ...newPlanteData, [name]: value });
    if (planteFormErrors[name]) {
      setPlanteFormErrors({ ...planteFormErrors, [name]: '' });
    }
  };

  const validatePlanteForm = () => {
    const errors = {};
    if (!newPlanteData.NomP.trim())    errors.NomP    = 'Le nom de la plante est requis';
    if (!newPlanteData.origine.trim()) errors.origine = 'L\'origine est requise';
    if (!newPlanteData.prix || isNaN(newPlanteData.prix) || parseFloat(newPlanteData.prix) <= 0) {
      errors.prix = 'Le prix doit être un nombre positif';
    }
    return errors;
  };

  const handleCreatePlante = async (e) => {
    e.preventDefault();
    const errors = validatePlanteForm();
    if (Object.keys(errors).length > 0) {
      setPlanteFormErrors(errors);
      return;
    }
    
    try {
      setSubmittingPlante(true);
      setError('');
      await planteService.create({ ...newPlanteData, prix: parseFloat(newPlanteData.prix) });
      handleClosePlanteModal();
      fetchPlantes();
      setSuccess('Plante ajoutée au catalogue avec succès !');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error creating plante:', err);
      setError(err.response?.data?.message || 'Erreur lors de la création de la plante. Veuillez réessayer.');
    } finally {
      setSubmittingPlante(false);
    }
  };

  // --- Add/edit jardin modal ---
  const handleShowJardinModal = (jardin = null) => {
    if (jardin) {
      setIsEditingJardin(true);
      setEditJardinId(jardin.NumJ);
      setJardinFormData({
        nomJardin: jardin.nomJardin,
        adresse: jardin.adresse,
        ville: jardin.ville,
        superficie: String(jardin.superficie)
      });
    } else {
      setIsEditingJardin(false);
      setEditJardinId(null);
      setJardinFormData({ nomJardin: '', adresse: '', ville: '', superficie: '' });
    }
    setJardinFormErrors({});
    setShowJardinModal(true);
  };

  const handleCloseJardinModal = () => {
    setShowJardinModal(false);
    setJardinFormData({ nomJardin: '', adresse: '', ville: '', superficie: '' });
  };

  const handleJardinInputChange = (e) => {
    const { name, value } = e.target;
    setJardinFormData({ ...jardinFormData, [name]: value });
    if (jardinFormErrors[name]) setJardinFormErrors({ ...jardinFormErrors, [name]: '' });
  };

  const validateJardinForm = () => {
    const errors = {};
    if (!jardinFormData.nomJardin.trim()) errors.nomJardin = 'Le nom du jardin est requis';
    if (!jardinFormData.adresse.trim())   errors.adresse   = 'L\'adresse est requise';
    if (!jardinFormData.ville.trim())     errors.ville     = 'La ville est requise';
    if (!jardinFormData.superficie || isNaN(jardinFormData.superficie) || parseFloat(jardinFormData.superficie) <= 0) {
      errors.superficie = 'La superficie doit être un nombre positif';
    }
    return errors;
  };

  const handleSaveJardin = async (e) => {
    e.preventDefault();
    const errors = validateJardinForm();
    if (Object.keys(errors).length > 0) {
      setJardinFormErrors(errors);
      return;
    }

    const payload = { ...jardinFormData, superficie: parseFloat(jardinFormData.superficie) };

    try {
      setSubmittingJardin(true);
      setError('');
      if (isEditingJardin) {
        await jardinService.update(editJardinId, payload);
        setSuccess('Jardin modifié avec succès !');
      } else {
        await jardinService.create(payload);
        setSuccess('Jardin créé avec succès !');
      }
      handleCloseJardinModal();
      fetchJardins();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error saving jardin:', err);
      setError(err.response?.data?.message || 'Erreur lors de la sauvegarde du jardin.');
    } finally {
      setSubmittingJardin(false);
    }
  };

  const handleDeleteJardin = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce jardin ?')) {
      try {
        await jardinService.delete(id);
        if (selectedJardin === String(id)) {
          setSelectedJardin('');
          setContenus([]);
        }
        fetchJardins();
        setSuccess('Jardin supprimé avec succès !');
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors de la suppression du jardin.');
      }
    }
  };

  if (loadingJardins || loadingPlantes) {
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
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Gestion de mes Jardins</h2>
        <div className="d-flex gap-2">
          {isPlantManager && (
            <Button variant="outline-success" onClick={handleShowPlanteModal} id="btn-ajouter-plante-catalogue">
              + Plante au catalogue
            </Button>
          )}
          {isGardener && (
            <Button variant="success" onClick={() => handleShowJardinModal()} id="btn-creer-jardin">
              + Créer un jardin
            </Button>
          )}
        </div>
      </div>

      {error   && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* My gardens list */}
      {isGardener && (
        <Card className="mb-4">
          <Card.Body>
            <Card.Title>Mes jardins</Card.Title>
            {jardins.length === 0 ? (
              <Alert variant="info">Vous n'avez pas encore de jardins. Créez-en un pour commencer !</Alert>
            ) : (
              <div className="table-responsive bg-white rounded-3 shadow-sm">
                <Table hover className="premium-table">
                  <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Ville</th>
                    <th>Superficie (m²)</th>
                    <th>Propriétaire</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jardins.map(jardin => (
                    <tr key={jardin.NumJ}>
                      <td>{jardin.nomJardin}</td>
                      <td>{jardin.ville}</td>
                      <td>{jardin.superficie}</td>
                      <td>{jardin.user ? jardin.user.name : 'Inconnu'}</td>
                      <td>
                        <div className="d-flex justify-content-center gap-2">
                          <button
                            className="btn-action btn-action-edit"
                            title="Modifier"
                            id={`btn-edit-j-${jardin.NumJ}`}
                            onClick={() => handleShowJardinModal(jardin)}
                          >
                            <strong style={{fontSize: '1.1rem'}}>M</strong>
                          </button>
                          <button
                            className="btn-action btn-action-delete"
                            title="Supprimer"
                            id={`btn-delete-j-${jardin.NumJ}`}
                            onClick={() => handleDeleteJardin(jardin.NumJ)}
                          >
                            <strong style={{fontSize: '1.1rem'}}>S</strong>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              </div>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Plant assignment section — only for plant managers */}
      {isPlantManager && (
        <>
          <Card className="mb-4">
            <Card.Body>
              <Card.Title>Assigner une plante à un jardin</Card.Title>
              <Form.Group className="mb-3">
                <Form.Label>Sélectionner un jardin (parmi les vôtres)</Form.Label>
                <Form.Select value={selectedJardin} onChange={handleJardinChange}>
                  <option value="">-- Choisir un jardin --</option>
                  {jardins.map(jardin => (
                    <option key={jardin.NumJ} value={jardin.NumJ}>
                      {jardin.nomJardin} ({jardin.ville})
                    </option>
                  ))}
                </Form.Select>
                {jardins.length === 0 && (
                  <Form.Text className="text-muted">
                    Vous n'avez pas encore de jardins. {isGardener ? 'Créez-en un ci-dessus.' : 'Vous devez aussi avoir le rôle Jardinier pour créer des jardins.'}
                  </Form.Text>
                )}
              </Form.Group>

              {selectedJardin && (
                <Form onSubmit={handleSubmit}>
                  <Row className="align-items-end">
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Plante</Form.Label>
                        <Form.Select
                          name="plante_id"
                          value={newPlante.plante_id}
                          onChange={handleFormChange}
                          required
                        >
                          <option value="">-- Choisir une plante --</option>
                          {plantes.map(plante => (
                            <option key={plante.NumP} value={plante.NumP}>
                              {plante.NomP} - {plante.origine} ({plante.prix} MAD)
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={3}>
                      <Form.Group className="mb-3">
                        <Form.Label>Quantité</Form.Label>
                        <Form.Control
                          type="number"
                          name="quantite"
                          value={newPlante.quantite}
                          onChange={handleFormChange}
                          min="1"
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={3}>
                      <Button
                        variant="primary"
                        type="submit"
                        className="w-100 mb-3"
                        disabled={submitting}
                      >
                        {submitting ? 'Ajout...' : 'Ajouter'}
                      </Button>
                    </Col>
                  </Row>
                </Form>
              )}
            </Card.Body>
          </Card>

          {selectedJardin && (
            <Card>
              <Card.Body>
                <Card.Title>Composition actuelle du jardin</Card.Title>
                {loadingContenus ? (
                  <div className="text-center my-4">
                    <Spinner animation="border" size="sm" />
                    <span className="ms-2">Chargement de la composition...</span>
                  </div>
                ) : contenus.length === 0 ? (
                  <Alert variant="info">Ce jardin ne contient pas encore de plantes.</Alert>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>Plante</th>
                        <th>Origine</th>
                        <th>Prix unitaire</th>
                        <th>Quantité</th>
                        <th>Date de plantation</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contenus.map(contenu => (
                        <tr key={contenu.idContenue}>
                          <td>{contenu.plante.NomP}</td>
                          <td>{contenu.plante.origine}</td>
                          <td>{contenu.plante.prix} MAD</td>
                          <td>{contenu.quantite}</td>
                          <td>{new Date(contenu.date_plantation).toLocaleDateString()}</td>
                          <td>
                            <Button
                              variant="danger"
                              size="sm"
                              id={`btn-delete-contenu-${contenu.idContenue}`}
                              onClick={() => handleDelete(contenu.idContenue)}
                            >
                              Supprimer
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          )}
        </>
      )}

      {/* Modal: ajouter une plante au catalogue */}
      <Modal show={showPlanteModal} onHide={handleClosePlanteModal}>
        <Modal.Header closeButton>
          <Modal.Title>Ajouter une nouvelle plante au catalogue</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleCreatePlante}>
            <Form.Group className="mb-3">
              <Form.Label>Nom de la plante</Form.Label>
              <Form.Control
                type="text"
                name="NomP"
                value={newPlanteData.NomP}
                onChange={handlePlanteInputChange}
                isInvalid={!!planteFormErrors.NomP}
              />
              <Form.Control.Feedback type="invalid">{planteFormErrors.NomP}</Form.Control.Feedback>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Origine</Form.Label>
              <Form.Control
                type="text"
                name="origine"
                value={newPlanteData.origine}
                onChange={handlePlanteInputChange}
                isInvalid={!!planteFormErrors.origine}
              />
              <Form.Control.Feedback type="invalid">{planteFormErrors.origine}</Form.Control.Feedback>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Prix (MAD)</Form.Label>
              <Form.Control
                type="number"
                name="prix"
                value={newPlanteData.prix}
                onChange={handlePlanteInputChange}
                isInvalid={!!planteFormErrors.prix}
                min="0"
                step="0.01"
              />
              <Form.Control.Feedback type="invalid">{planteFormErrors.prix}</Form.Control.Feedback>
            </Form.Group>
            
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={handleClosePlanteModal}>Annuler</Button>
              <Button variant="primary" type="submit" disabled={submittingPlante}>
                {submittingPlante ? 'Création...' : 'Créer la plante'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Modal: créer / modifier un jardin */}
      <Modal show={showJardinModal} onHide={handleCloseJardinModal}>
        <Modal.Header closeButton>
          <Modal.Title>{isEditingJardin ? 'Modifier le jardin' : 'Créer un nouveau jardin'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSaveJardin}>
            <Form.Group className="mb-3">
              <Form.Label>Nom du jardin</Form.Label>
              <Form.Control
                type="text"
                name="nomJardin"
                value={jardinFormData.nomJardin}
                onChange={handleJardinInputChange}
                isInvalid={!!jardinFormErrors.nomJardin}
              />
              <Form.Control.Feedback type="invalid">{jardinFormErrors.nomJardin}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Adresse</Form.Label>
              <Form.Control
                type="text"
                name="adresse"
                value={jardinFormData.adresse}
                onChange={handleJardinInputChange}
                isInvalid={!!jardinFormErrors.adresse}
              />
              <Form.Control.Feedback type="invalid">{jardinFormErrors.adresse}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Ville</Form.Label>
              <Form.Control
                type="text"
                name="ville"
                value={jardinFormData.ville}
                onChange={handleJardinInputChange}
                isInvalid={!!jardinFormErrors.ville}
              />
              <Form.Control.Feedback type="invalid">{jardinFormErrors.ville}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Superficie (m²)</Form.Label>
              <Form.Control
                type="number"
                name="superficie"
                value={jardinFormData.superficie}
                onChange={handleJardinInputChange}
                isInvalid={!!jardinFormErrors.superficie}
                min="0"
                step="0.01"
              />
              <Form.Control.Feedback type="invalid">{jardinFormErrors.superficie}</Form.Control.Feedback>
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={handleCloseJardinModal}>Annuler</Button>
              <Button variant="primary" type="submit" disabled={submittingJardin}>
                {submittingJardin ? 'Sauvegarde...' : (isEditingJardin ? 'Modifier le jardin' : 'Créer le jardin')}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default GestionJardins;