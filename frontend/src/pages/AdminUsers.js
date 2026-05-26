import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Form, Alert, Spinner, Button, Modal } from 'react-bootstrap';
import { userService } from '../services/api';
import { useAuth } from '../services/AuthContext';
import { Navigate } from 'react-router-dom';

const AdminUsers = () => {
  const { hasRole, currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  // Modals state
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({ name: '', username: '', password: '' });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    if (hasRole('admin')) {
      fetchUsers();
    }
  }, [hasRole]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await userService.getAll();
      setUsers(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Impossible de récupérer la liste des utilisateurs.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      setUpdatingId(userId);
      setError('');
      setSuccess('');
      
      const response = await userService.updateRole(userId, newRole);
      
      // Update the local state to reflect the new role
      setUsers(users.map(user => user.id === userId ? { ...user, role: response.data.user.role } : user));
      setSuccess(`Rôle mis à jour avec succès pour l'utilisateur ${response.data.user.name}.`);
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error updating role:', err);
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour du rôle.');
      fetchUsers();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleEditClick = (user) => {
    setSelectedUser(user);
    setFormData({ name: user.name, username: user.username, password: '' });
    setFormErrors({});
    setShowEditModal(true);
  };

  const handleDeleteClick = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      setUpdatingId(selectedUser.id);
      setFormErrors({});
      
      const updateData = { name: formData.name, username: formData.username };
      if (formData.password) {
        updateData.password = formData.password;
      }

      const response = await userService.update(selectedUser.id, updateData);
      
      setUsers(users.map(user => user.id === selectedUser.id ? { ...user, ...response.data.user } : user));
      setSuccess('Utilisateur mis à jour avec succès.');
      setTimeout(() => setSuccess(''), 3000);
      setShowEditModal(false);
    } catch (err) {
      console.error('Error updating user:', err);
      if (err.response?.status === 422) {
        setFormErrors(err.response.data);
      } else {
        setError('Erreur lors de la mise à jour de l\'utilisateur.');
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      setUpdatingId(selectedUser.id);
      await userService.delete(selectedUser.id);
      
      setUsers(users.filter(user => user.id !== selectedUser.id));
      setSuccess('Utilisateur supprimé avec succès.');
      setTimeout(() => setSuccess(''), 3000);
      setShowDeleteModal(false);
    } catch (err) {
      console.error('Error deleting user:', err);
      setError(err.response?.data?.message || 'Erreur lors de la suppression de l\'utilisateur.');
    } finally {
      setUpdatingId(null);
      setShowDeleteModal(false);
    }
  };

  // Guard: if not admin, redirect or show unauthorized
  if (!hasRole('admin')) {
    return <Navigate to="/dashboard" replace />;
  }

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
    <Container className="mt-4 mb-5">
      <Row className="mb-4">
        <Col>
          <h2><i className="bi bi-shield-lock me-2"></i>Administration des Utilisateurs</h2>
          <p className="text-muted">Gérez les rôles et les accès de tous les utilisateurs inscrits sur la plateforme.</p>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <div className="admin-table-container mb-4">
        {users.length === 0 ? (
          <Alert variant="info" className="m-0 border-0 rounded-0">Aucun utilisateur trouvé.</Alert>
        ) : (
          <div className="table-responsive bg-white">
            <Table hover className="premium-table">
              <thead>
                <tr>
                  <th width="5%">ID</th>
                  <th width="25%">Utilisateur</th>
                  <th width="20%">Compte</th>
                  <th width="35%">Rôle attribué</th>
                  <th width="15%" className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className={user.id === currentUser.id ? 'bg-light' : ''}>
                    <td className="text-muted fw-bold">#{user.id}</td>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="user-avatar me-3">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="fw-bold" style={{ color: '#0e2a16' }}>{user.name}</div>
                          {user.id === currentUser.id && (
                            <span className="badge bg-success bg-opacity-25 text-success border border-success mt-1" style={{ fontSize: '0.7rem' }}>C'est vous</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="text-muted">@{user.username}</div>
                      <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                        Inscrit le {new Date(user.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td>
                      <div className="position-relative d-inline-block w-100" style={{ maxWidth: '300px' }}>
                        <Form.Select 
                          value={user.role || ''} 
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          disabled={updatingId === user.id || user.id === currentUser.id}
                          className={`role-select-premium ${updatingId === user.id ? 'opacity-50' : ''}`}
                        >
                          <option value="">Lecteur (Lecture seule)</option>
                          <option value="garden">Jardinier</option>
                          <option value="plant">Gestionnaire de plantes</option>
                          <option value="garden,plant">Jardinier & Plantes</option>
                          <option value="admin">Administrateur</option>
                        </Form.Select>
                        {updatingId === user.id && (
                          <div className="position-absolute top-50 end-0 translate-middle-y pe-4">
                            <Spinner animation="border" size="sm" variant="success" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="d-flex justify-content-center gap-2">
                        <button 
                          className="btn-action btn-action-edit"
                          title="Modifier"
                          onClick={() => handleEditClick(user)}
                          disabled={updatingId === user.id}
                        >
                          <strong style={{fontSize: '1.1rem'}}>M</strong>
                        </button>
                        <button 
                          className="btn-action btn-action-delete"
                          title="Supprimer"
                          onClick={() => handleDeleteClick(user)}
                          disabled={updatingId === user.id || user.id === currentUser.id}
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
      </div>

      {/* Edit Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Modifier l'utilisateur</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEditSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nom complet</Form.Label>
              <Form.Control 
                type="text" 
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                isInvalid={!!formErrors.name}
                required
              />
              <Form.Control.Feedback type="invalid">
                {formErrors.name && formErrors.name[0]}
              </Form.Control.Feedback>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Nom d'utilisateur</Form.Label>
              <Form.Control 
                type="text" 
                value={formData.username} 
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                isInvalid={!!formErrors.username}
                required
              />
              <Form.Control.Feedback type="invalid">
                {formErrors.username && formErrors.username[0]}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Nouveau mot de passe (optionnel)</Form.Label>
              <Form.Control 
                type="password" 
                value={formData.password} 
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                isInvalid={!!formErrors.password}
                placeholder="Laissez vide pour conserver l'actuel"
              />
              <Form.Control.Feedback type="invalid">
                {formErrors.password && formErrors.password[0]}
              </Form.Control.Feedback>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>Annuler</Button>
            <Button variant="primary" type="submit" disabled={updatingId !== null}>
              {updatingId === selectedUser?.id ? <Spinner animation="border" size="sm" /> : 'Enregistrer'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirmer la suppression</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Êtes-vous sûr de vouloir supprimer l'utilisateur <strong>{selectedUser?.name}</strong> ? 
          <br /><br />
          <span className="text-danger">Cette action est irréversible.</span>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>Annuler</Button>
          <Button variant="danger" onClick={handleDeleteConfirm} disabled={updatingId !== null}>
            {updatingId === selectedUser?.id ? <Spinner animation="border" size="sm" /> : 'Oui, supprimer'}
          </Button>
        </Modal.Footer>
      </Modal>

    </Container>
  );
};

export default AdminUsers;
