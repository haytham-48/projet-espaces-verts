import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import { Container, Row, Col, Form, Button, Card, Alert } from 'react-bootstrap';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    password_confirmation: '',
    role: ''
  });
  const [errors, setErrors] = useState({});
  const [registerError, setRegisterError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    }
    if (!formData.username.trim()) {
      newErrors.username = 'Le nom d\'utilisateur est requis';
    }
    if (!formData.password) {
      newErrors.password = 'Le mot de passe est requis';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
    }
    if (formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation = 'Les mots de passe ne correspondent pas';
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }
    
    try {
      setIsLoading(true);
      setRegisterError('');
      await register(formData);
      navigate('/login', { state: { message: 'Inscription réussie ! Vous pouvez maintenant vous connecter.' } });
    } catch (error) {
      console.error('Registration error:', error);
      if (error.response?.status === 422) {
        const backendErrors = error.response.data;
        const newFormErrors = { ...errors };
        let generalError = '';

        if (backendErrors.username) newFormErrors.username = 'Ce nom d\'utilisateur est déjà utilisé';
        if (backendErrors.password) newFormErrors.password = backendErrors.password[0];
        if (backendErrors.name) newFormErrors.name = backendErrors.name[0];
        if (backendErrors.role) generalError = backendErrors.role[0];

        setErrors(newFormErrors);
        if (generalError) {
          setRegisterError(generalError);
        } else if (!backendErrors.username && !backendErrors.password && !backendErrors.name) {
           // Display any other unexpected validation errors as a string
           setRegisterError(JSON.stringify(backendErrors));
        }
      } else {
        setRegisterError(error.response?.data?.message || 'Échec de l\'inscription. Veuillez réessayer.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Role descriptions for user guidance
  const roleDescriptions = {
    '': 'Accès en lecture seule : vous pouvez consulter les jardins et les plantes, mais pas les modifier.',
    'garden': 'Jardinier : vous pouvez créer et gérer vos propres jardins.',
    'plant': 'Gestionnaire de plantes : vous pouvez ajouter des plantes et les assigner à des jardins qui vous appartiennent.',
    'garden,plant': 'Jardinier & Gestionnaire de plantes : accès complet — créez vos jardins et gérez les plantes qui s\'y trouvent.',
  };

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={8}>
          <Card>
            <Card.Header as="h4" className="text-center">Inscription</Card.Header>
            <Card.Body>
              {registerError && <Alert variant="danger">{registerError}</Alert>}
              
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Nom</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    isInvalid={!!errors.name}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.name}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Nom d'utilisateur</Form.Label>
                  <Form.Control
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    isInvalid={!!errors.username}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.username}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Rôle</Form.Label>
                  <Form.Select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    id="role-select"
                  >
                    <option value="">Lecteur (consultation uniquement)</option>
                    <option value="garden">Jardinier (gestion des jardins)</option>
                    <option value="plant">Gestionnaire de plantes</option>
                    <option value="garden,plant">Jardinier &amp; Gestionnaire de plantes</option>
                  </Form.Select>
                  {formData.role !== undefined && (
                    <Form.Text className="text-muted mt-1 d-block">
                      {roleDescriptions[formData.role]}
                    </Form.Text>
                  )}
                </Form.Group>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Mot de passe</Form.Label>
                      <Form.Control
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        isInvalid={!!errors.password}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.password}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Confirmez le mot de passe</Form.Label>
                      <Form.Control
                        type="password"
                        name="password_confirmation"
                        value={formData.password_confirmation}
                        onChange={handleChange}
                        isInvalid={!!errors.password_confirmation}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.password_confirmation}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>

                <Button 
                  variant="primary" 
                  type="submit" 
                  className="w-100"
                  disabled={isLoading}
                >
                  {isLoading ? 'Inscription en cours...' : "S'inscrire"}
                </Button>
              </Form>
            </Card.Body>
            <Card.Footer className="text-center">
              <div>Déjà inscrit ? <Link to="/login">Se connecter</Link></div>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Register;