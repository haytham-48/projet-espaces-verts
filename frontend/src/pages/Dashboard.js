import React from 'react';
import { Container, Row, Col, Card, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';

const Dashboard = () => {
  const { currentUser, hasRole } = useAuth();

  const isGardener     = hasRole('garden');
  const isPlantManager = hasRole('plant');
  const isAdmin        = hasRole('admin');
  const isViewer       = !isGardener && !isPlantManager && !isAdmin;

  return (
    <Container className="mt-5 mb-5">
      {/* Hero Welcome Section */}
      <div className="welcome-banner text-center mb-5 p-5">
        <h1 className="display-4 fw-bold mb-3" style={{ color: '#0e2a16', fontFamily: 'Outfit' }}>
          🌿 Bienvenue, {currentUser.name} !
        </h1>
        <p className="lead" style={{ color: '#2c3e50', maxWidth: '700px', margin: '0 auto', fontFamily: 'Inter' }}>
          Votre espace de gestion des espaces verts. Cultivez, organisez et suivez l'évolution de vos magnifiques jardins en toute simplicité.
        </p>

        {/* Role info banner for viewer */}
        {isViewer && (
          <Alert variant="info" className="mt-4 mx-auto" style={{ maxWidth: '600px' }}>
            <strong>Mode lecture seule.</strong> Vous pouvez consulter les jardins et les plantes, mais pas les modifier. Contactez un administrateur pour changer votre rôle.
          </Alert>
        )}
      </div>
      
      <Row className="g-4 justify-content-center">
        {/* Card 1: Les Jardins — visible to all */}
        <Col lg={4} md={6}>
          <Card className="h-100 text-center dashboard-feature-card">
            <Card.Body className="p-4 d-flex flex-column">
              <div className="icon-wrapper mb-4">
                <span style={{ fontSize: '3rem' }}>🌳</span>
              </div>
              <Card.Title as="h3" className="mb-3">Les Jardins</Card.Title>
              <Card.Text className="flex-grow-1 text-muted" style={{ fontSize: '1.05rem' }}>
                {isGardener
                  ? 'Gérez et organisez tous vos jardins. Vous pouvez voir la liste de vos espaces et les filtrer par ville.'
                  : 'Consultez la liste de tous les jardins de notre communauté et découvrez de nouveaux espaces.'}
              </Card.Text>
              <Link to="/jardins" className="btn btn-success mt-4 w-100 py-3 fw-bold shadow-sm">
                Explorer les jardins
              </Link>
            </Card.Body>
          </Card>
        </Col>
        
        {/* Card 2: Gestion des Jardins — gardeners only */}
        {isGardener && (
          <Col lg={4} md={6}>
            <Card className="h-100 text-center dashboard-feature-card">
              <Card.Body className="p-4 d-flex flex-column">
                <div className="icon-wrapper mb-4">
                  <span style={{ fontSize: '3rem' }}>🏡</span>
                </div>
                <Card.Title as="h3" className="mb-3">Gestion des Jardins</Card.Title>
                <Card.Text className="flex-grow-1 text-muted" style={{ fontSize: '1.05rem' }}>
                  {isPlantManager
                    ? 'Créez vos jardins et gérez les plantes qui s\'y trouvent. Contrôle total sur vos espaces verts.'
                    : 'Ajoutez, modifiez ou supprimez vos espaces verts. Gardez le contrôle total sur l\'organisation de vos jardins.'}
                </Card.Text>
                <Link to="/gestion-jardins" className="btn btn-success mt-4 w-100 py-3 fw-bold shadow-sm">
                  Gérer mes jardins
                </Link>
              </Card.Body>
            </Card>
          </Col>
        )}
        
        {/* Card 3: Catalogue des Plantes — visible to all */}
        <Col lg={4} md={6}>
          <Card className="h-100 text-center dashboard-feature-card">
            <Card.Body className="p-4 d-flex flex-column">
              <div className="icon-wrapper mb-4">
                <span style={{ fontSize: '3rem' }}>🌸</span>
              </div>
              <Card.Title as="h3" className="mb-3">Catalogue des Plantes</Card.Title>
              <Card.Text className="flex-grow-1 text-muted" style={{ fontSize: '1.05rem' }}>
                {isPlantManager
                  ? 'Gérez vos propres plantes, ajoutez de nouvelles espèces et assignez-les à vos jardins.'
                  : 'Explorez notre vaste catalogue de plantes disponibles. Consultez leurs caractéristiques et origines.'}
              </Card.Text>
              <Link to="/plantes" className="btn btn-success mt-4 w-100 py-3 fw-bold shadow-sm">
                Voir les plantes
              </Link>
            </Card.Body>
          </Card>
        </Col>
        
        {/* Card 4: Administration — admin only */}
        {isAdmin && (
          <Col lg={4} md={6}>
            <Card className="h-100 text-center dashboard-feature-card" style={{ borderColor: '#ffc107', borderWidth: '2px' }}>
              <Card.Body className="p-4 d-flex flex-column">
                <div className="icon-wrapper mb-4">
                  <span style={{ fontSize: '3rem' }}>🛡️</span>
                </div>
                <Card.Title as="h3" className="mb-3 text-warning">Administration</Card.Title>
                <Card.Text className="flex-grow-1 text-muted" style={{ fontSize: '1.05rem' }}>
                  Espace réservé aux administrateurs. Gérez tous les utilisateurs de la plateforme et mettez à jour leurs rôles et accès instantanément.
                </Card.Text>
                <Link to="/admin-users" className="btn btn-warning text-dark mt-4 w-100 py-3 fw-bold shadow-sm">
                  Gérer les utilisateurs
                </Link>
              </Card.Body>
            </Card>
          </Col>
        )}
      </Row>
    </Container>
  );
};

export default Dashboard;