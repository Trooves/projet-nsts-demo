import React, { useState, useEffect } from "react";
import { 
  Users, 
  Trophy, 
  BarChart3, 
  Settings, 
  Search, 
  Edit2, 
  Trash2, 
  Ban, 
  CheckCircle, 
  XCircle,
  Crown,
  Sword,
  Shield,
  Calendar,
  TrendingUp,
  Activity,
  Zap,
  Plus,
  Save,
  RefreshCw,
  BookOpen,
  Shuffle,
  X
} from 'lucide-react';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [searchTerm, setSearchTerm] = useState('');
  const [showSpellForm, setShowSpellForm] = useState(false);
  const [showDeckForm, setShowDeckForm] = useState(false);
  const [editingSpell, setEditingSpell] = useState(null);
  const [editingDeck, setEditingDeck] = useState(null);
  const [loading, setLoading] = useState(false);

  // États pour les données
  
  const [users, setUsers] = useState([]);
  const [spells, setSpells] = useState([]);
  const [decks, setDecks] = useState([]);
  const [stats, setStats] = useState([]);
  const [deckSpells, setDeckSpells] = useState([]);


  
  // Form states
  const [spellForm, setSpellForm] = useState({
    nom: '',
    element: 'Feu',
    degats: 0,
    description: '',
    effet: ''
  });


  const API_BASE = 'http://217.154.124.81:3000/api';

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const res = await fetch(`${API_BASE}/users/me`, { credentials: 'include' });
        if (!res.ok) throw new Error('Non autorisé');
        const data = await res.json();
        if (!data.admin) {
          window.location.href = 'http://217.154.124.81';
        }
      } catch (error) {
        window.location.href = 'http://217.154.124.81';
      }
    };
    checkAdmin();
  }, []);


  // Navigation items
  const navigationItems = [
    { id: 'users', label: 'Gestion des Utilisateurs', icon: Users },
    { id: 'spells', label: 'Gestion des Sorts', icon: Zap },
    { id: 'decks', label: 'Gestion des Decks', icon: BookOpen },
    { id: 'scores', label: 'Scores et Classements', icon: Trophy },
    { id: 'stats', label: 'Statistiques', icon: BarChart3 },
    { id: 'settings', label: 'Paramètres', icon: Settings }
  ];

  // API calls
  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_BASE}/users`);
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
    }
  };

  const fetchSpells = async () => {
    try {
      const response = await fetch(`${API_BASE}/sorts`);
      const data = await response.json();
      setSpells(data);
    } catch (error) {
      console.error('Erreur lors du chargement des sorts:', error);
    }
  };

  const fetchDecks = async () => {
    try {
      const response = await fetch(`${API_BASE}/decks`);
      const data = await response.json();
      setDecks(data);
    } catch (error) {
      console.error('Erreur lors du chargement des decks:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE}/stats/all`);
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    }
  };

  const fetchDeckSpells = async (deckId) => {
    try {
      const response = await fetch(`${API_BASE}/decks/${deckId}`);
      const data = await response.json();
      setDeckSpells(data);
    } catch (error) {
      console.error('Erreur lors du chargement des sorts du deck:', error);
    }
  };

  // CRUD operations
  const deleteUser = async (userId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      try {
        await fetch(`${API_BASE}/users/${userId}`, { method: 'DELETE' });
        fetchUsers();
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
      }
    }
  };

  const toggleUserBan = async (userId, currentBanStatus) => {
    try {
      await fetch(`${API_BASE}/users/${userId}/ban`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ banned: !currentBanStatus })
      });
      fetchUsers();
    } catch (error) {
      console.error('Erreur lors du changement de statut:', error);
    }
  };

  const saveSpell = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingSpell) {
        await fetch(`${API_BASE}/sorts/${editingSpell.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(spellForm)
        });
      } else {
        await fetch(`${API_BASE}/sorts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(spellForm)
        });
      }
      setShowSpellForm(false);
      setEditingSpell(null);
      setSpellForm({ nom: '', element: 'Feu', degats: 0, description: '', effet: '' });
      fetchSpells();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
    setLoading(false);
  };

  const deleteSpell = async (spellId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce sort ?')) {
      try {
        await fetch(`${API_BASE}/sorts/${spellId}`, { method: 'DELETE' });
        fetchSpells();
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
      }
    }
  };

  const createRandomDeck = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/decks/random`, { method: 'POST' });
      if (response.ok) {
        fetchDecks();
      } else {
        const error = await response.json();
        alert(error.error);
      }
    } catch (error) {
      console.error('Erreur lors de la création du deck:', error);
    }
    setLoading(false);
  };

  const deleteDeck = async (deckId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce deck ?')) {
      try {
        await fetch(`${API_BASE}/decks/${deckId}`, { method: 'DELETE' });
        fetchDecks();
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
      }
    }
  };

  const removeSpellFromDeck = async (deckId, spellId) => {
    try {
      await fetch(`${API_BASE}/decks/${deckId}/sort/${spellId}`, { method: 'DELETE' });
      fetchDeckSpells(deckId);
    } catch (error) {
      console.error('Erreur lors de la suppression du sort:', error);
    }
  };

  const addSpellToDeck = async (deckId, spellId) => {
    try {
      await fetch(`${API_BASE}/decks/add-sort`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deck_id: deckId, sort_id: spellId })
      });
      fetchDeckSpells(deckId);
    } catch (error) {
      console.error('Erreur lors de l\'ajout du sort:', error);
    }
  };

  const deleteScore = async (scoreId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce score ?')) {
      try {
        await fetch(`${API_BASE}/stats/${scoreId}`, { method: 'DELETE' });
        fetchStats();
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
      }
    }
  };

  // Effects
  useEffect(() => {
    switch (activeTab) {
      case 'users':
        fetchUsers();
        break;
      case 'spells':
        fetchSpells();
        break;
      case 'decks':
        fetchDecks();
        break;
      case 'scores':
        fetchStats();
        break;
    }
  }, [activeTab]);

  // Filtered data
  const filteredUsers = users.filter(user =>
    user.mail?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSpells = spells.filter(spell =>
    spell.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    spell.element?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredStats = stats.filter(stat =>
    stat.mail?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Render functions
  const renderUserManagement = () => (
    <div className="content-section">
      <div className="section-header">
        <h2 className="section-title">
          <Users className="icon-large purple" />
          Gestion des Utilisateurs
        </h2>
        <div className="search-container">
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher un utilisateur..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="table-container">
        <div className="table-wrapper">
          <table className="admin-table">
            <thead className="table-header">
              <tr>
                <th className="table-cell header-cell purple-text">ID</th>
                <th className="table-cell header-cell purple-text">Email</th>
                <th className="table-cell header-cell purple-text">Admin</th>
                <th className="table-cell header-cell purple-text">En Partie</th>
                <th className="table-cell header-cell purple-text">Actions</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="table-row">
                  <td className="table-cell">{user.id}</td>
                  <td className="table-cell">{user.mail}</td>
                  <td className="table-cell">
                    <span className={`status-badge ${user.admin ? 'status-admin' : 'status-user'}`}>
                      {user.admin ? <Crown className="status-icon" /> : <Users className="status-icon" />}
                      {user.admin ? 'Admin' : 'Utilisateur'}
                    </span>
                  </td>
                  <td className="table-cell">
                    <span className={`status-badge ${user.partie_en_cours ? 'status-active' : 'status-inactive'}`}>
                      {user.partie_en_cours ? 'En cours' : 'Inactif'}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="action-buttons">
                      <button 
                        className={`action-btn ${user.banned ? 'btn-green' : 'btn-orange'}`}
                        onClick={() => toggleUserBan(user.id, user.banned)}
                        title={user.banned ? 'Débannir' : 'Bannir'}
                      >
                        {user.banned ? <CheckCircle className="action-icon" /> : <Ban className="action-icon" />}
                      </button>
                      <button 
                        className="action-btn btn-red"
                        onClick={() => deleteUser(user.id)}
                        title="Supprimer l'utilisateur"
                      >
                        <Trash2 className="action-icon" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderSpellManagement = () => (
    <div className="content-section">
      <div className="section-header">
        <h2 className="section-title">
          <Zap className="icon-large blue" />
          Gestion des Sorts
        </h2>
        <div className="header-actions">
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher un sort..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            className="btn-primary"
            onClick={() => {
              setShowSpellForm(true);
              setEditingSpell(null);
              setSpellForm({ nom: '', element: 'Feu', degats: 0, description: '', effet: '' });
            }}
          >
            <Plus className="btn-icon" />
            Ajouter un Sort
          </button>
        </div>
      </div>

      {showSpellForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editingSpell ? 'Modifier le Sort' : 'Ajouter un Sort'}</h3>
              <button 
                className="modal-close"
                onClick={() => {
                  setShowSpellForm(false);
                  setEditingSpell(null);
                }}
              >
                <X />
              </button>
            </div>
            <form onSubmit={saveSpell} className="spell-form">
              <div className="form-group">
                <label className="form-label">Nom du Sort</label>
                <input
                  type="text"
                  className="form-input"
                  value={spellForm.nom}
                  onChange={(e) => setSpellForm({...spellForm, nom: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Élément</label>
                <select
                  className="form-input"
                  value={spellForm.element}
                  onChange={(e) => setSpellForm({...spellForm, element: e.target.value})}
                >
                  <option value="Feu">Feu</option>
                  <option value="Eau">Eau</option>
                  <option value="Terre">Terre</option>
                  <option value="Air">Air</option>
                  <option value="Lumière">Lumière</option>
                  <option value="Ténèbres">Ténèbres</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Dégâts</label>
                <input
                  type="number"
                  className="form-input"
                  value={spellForm.degats}
                  onChange={(e) => setSpellForm({...spellForm, degats: parseInt(e.target.value)})}
                  min="0"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={spellForm.description}
                  onChange={(e) => setSpellForm({...spellForm, description: e.target.value})}
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Effet</label>
                <textarea
                  className="form-textarea"
                  value={spellForm.effet}
                  onChange={(e) => setSpellForm({...spellForm, effet: e.target.value})}
                  rows="2"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={loading}>
                  <Save className="btn-icon" />
                  {loading ? 'Sauvegarde...' : 'Sauvegarder'}
                </button>
                <button 
                  type="button" 
                  className="btn-secondary"
                  onClick={() => {
                    setShowSpellForm(false);
                    setEditingSpell(null);
                  }}
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="table-container">
        <div className="table-wrapper">
          <table className="admin-table">
            <thead className="table-header">
              <tr>
                <th className="table-cell header-cell blue-text">Nom</th>
                <th className="table-cell header-cell blue-text">Élément</th>
                <th className="table-cell header-cell blue-text">Dégâts</th>
                <th className="table-cell header-cell blue-text">Description</th>
                <th className="table-cell header-cell blue-text">Effet</th>
                <th className="table-cell header-cell blue-text">Actions</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {filteredSpells.map((spell) => (
                <tr key={spell.id} className="table-row">
                  <td className="table-cell font-bold">{spell.nom}</td>
                  <td className="table-cell">
                    <span className={`element-badge element-${spell.element?.toLowerCase()}`}>
                      {spell.element}
                    </span>
                  </td>
                  <td className="table-cell">{spell.degats}</td>
                  <td className="table-cell text-sm">{spell.description}</td>
                  <td className="table-cell text-sm">{spell.effet}</td>
                  <td className="table-cell">
                    <div className="action-buttons">
                      <button 
                        className="action-btn btn-blue"
                        onClick={() => {
                          setEditingSpell(spell);
                          setSpellForm(spell);
                          setShowSpellForm(true);
                        }}
                        title="Modifier le sort"
                      >
                        <Edit2 className="action-icon" />
                      </button>
                      <button 
                        className="action-btn btn-red"
                        onClick={() => deleteSpell(spell.id)}
                        title="Supprimer le sort"
                      >
                        <Trash2 className="action-icon" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderDeckManagement = () => (
    <div className="content-section">
      <div className="section-header">
        <h2 className="section-title">
          <BookOpen className="icon-large green" />
          Gestion des Decks
        </h2>
        <div className="header-actions">
          <div className="info-badge">
            <span className="info-text">
              {spells.length} sorts disponibles - Minimum 21 requis pour créer un deck
            </span>
          </div>
          <button 
            className="btn-primary"
            onClick={createRandomDeck}
            disabled={loading || spells.length < 21}
          >
            <Shuffle className="btn-icon" />
            {loading ? 'Création...' : 'Créer Deck Aléatoire'}
          </button>
        </div>
      </div>

      <div className="deck-grid">
        {decks.map((deck) => (
          <div key={deck.id} className="deck-card">
            <div className="deck-header">
              <h3 className="deck-title">Deck #{deck.id}</h3>
              <div className="deck-count">{deck.spell_count}/20 sorts</div>
            </div>
            <div className="deck-progress">
              <div 
                className="deck-progress-bar" 
                style={{ width: `${(deck.spell_count / 20) * 100}%` }}
              ></div>
            </div>
            <div className="deck-actions">
              <button 
                className="btn-secondary"
                onClick={() => {
                  setEditingDeck(deck);
                  fetchDeckSpells(deck.id);
                  setShowDeckForm(true);
                }}
              >
                <Edit2 className="btn-icon" />
                Modifier
              </button>
              <button 
                className="btn-danger"
                onClick={() => deleteDeck(deck.id)}
              >
                <Trash2 className="btn-icon" />
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>

      {showDeckForm && editingDeck && (
        <div className="modal-overlay">
          <div className="modal-content modal-large">
            <div className="modal-header">
              <h3>Modifier Deck #{editingDeck.id}</h3>
              <button 
                className="modal-close"
                onClick={() => {
                  setShowDeckForm(false);
                  setEditingDeck(null);
                  setDeckSpells([]);
                }}
              >
                <X />
              </button>
            </div>
            <div className="deck-editor">
              <div className="deck-current">
                <h4>Sorts dans le deck ({deckSpells.length}/20)</h4>
                <div className="spell-list">
                  {deckSpells.map((spell) => (
                    <div key={spell.id} className="spell-item">
                      <span className="spell-name">{spell.nom}</span>
                      <span className={`element-badge element-${spell.element?.toLowerCase()}`}>
                        {spell.element}
                      </span>
                      <span className="spell-damage">{spell.degats} dégâts</span>
                      <button 
                        className="btn-small btn-danger"
                        onClick={() => removeSpellFromDeck(editingDeck.id, spell.id)}
                        title="Retirer du deck"
                      >
                        <X />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              {deckSpells.length < 20 && (
                <div className="deck-available">
                  <h4>Sorts disponibles</h4>
                  <div className="spell-list">
                    {spells
                      .filter(spell => !deckSpells.find(ds => ds.id === spell.id))
                      .map((spell) => (
                        <div key={spell.id} className="spell-item">
                          <span className="spell-name">{spell.nom}</span>
                          <span className={`element-badge element-${spell.element?.toLowerCase()}`}>
                            {spell.element}
                          </span>
                          <span className="spell-damage">{spell.degats} dégâts</span>
                          <button 
                            className="btn-small btn-primary"
                            onClick={() => addSpellToDeck(editingDeck.id, spell.id)}
                            title="Ajouter au deck"
                          >
                            <Plus />
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderScoreManagement = () => (
    <div className="content-section">
      <div className="section-header">
        <h2 className="section-title">
          <Trophy className="icon-large yellow" />
          Scores et Classements
        </h2>
        <div className="search-container">
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher un joueur..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="table-container">
        <div className="table-wrapper">
          <table className="admin-table">
            <thead className="table-header">
              <tr>
                <th className="table-cell header-cell yellow-text">Joueur</th>
                <th className="table-cell header-cell yellow-text">Parties</th>
                <th className="table-cell header-cell yellow-text">Meilleur Score</th>
                <th className="table-cell header-cell yellow-text">Score Moyen</th>
                <th className="table-cell header-cell yellow-text">Actions</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {filteredStats.map((stat) => (
                <tr key={stat.id} className="table-row">
                  <td className="table-cell font-bold">{stat.mail}</td>
                  <td className="table-cell">{stat.parties_jouees}</td>
                  <td className="table-cell">
                    <span className="score-badge high">{stat.meilleur_score}</span>
                  </td>
                  <td className="table-cell">
                    <span className="score-badge">{Math.round(stat.score_moyen)}</span>
                  </td>
                  <td className="table-cell">
                    <div className="action-buttons">
                      <button 
                        className="action-btn btn-red"
                        onClick={() => deleteScore(stat.id)}
                        title="Supprimer ce score"
                      >
                        <Trash2 className="action-icon" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderStats = () => (
    <div className="content-section">
      <h2 className="section-title">
        <BarChart3 className="icon-large orange" />
        Statistiques du Jeu
      </h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Users />
          </div>
          <div className="stat-content">
            <h3 className="stat-number">{users.length}</h3>
            <p className="stat-label">Utilisateurs Total</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon yellow">
            <Zap />
          </div>
          <div className="stat-content">
            <h3 className="stat-number">{spells.length}</h3>
            <p className="stat-label">Sorts Disponibles</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon green">
            <BookOpen />
          </div>
          <div className="stat-content">
            <h3 className="stat-number">{decks.length}</h3>
            <p className="stat-label">Decks Créés</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon purple">
            <Trophy />
          </div>
          <div className="stat-content">
            <h3 className="stat-number">{stats.length}</h3>
            <p className="stat-label">Joueurs Actifs</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="content-section">
      <h2 className="section-title">
        <Settings className="icon-large gray" />
        Paramètres du Système
      </h2>
      
      <div className="settings-section">
        <div className="setting-item">
          <h3>Configuration du Jeu</h3>
          <p>Gérer les paramètres généraux du jeu</p>
          <button className="btn-secondary">
            <Edit2 className="btn-icon" />
            Modifier
          </button>
        </div>
        
        <div className="setting-item">
          <h3>Sauvegarde des Données</h3>
          <p>Exporter ou importer les données du jeu</p>
          <div className="action-buttons">
            <button className="btn-primary">
              <Save className="btn-icon" />
              Exporter
            </button>
            <button className="btn-secondary">
              <RefreshCw className="btn-icon" />
              Importer
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="admin-panel">
      <div className="admin-container">
        <aside className="sidebar">
          <div className="logo">
            <h1>Admin Panel</h1>
          </div>
          <nav>
            <ul className="nav-list">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id} className="nav-item">
                    <a
                      href="#"
                      className={`nav-link ${activeTab === item.id ? 'active' : ''}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveTab(item.id);
                        setSearchTerm('');
                      }}
                    >
                      <Icon className="nav-icon" />
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <main className="main-content">
          {activeTab === 'users' && renderUserManagement()}
          {activeTab === 'spells' && renderSpellManagement()}
          {activeTab === 'decks' && renderDeckManagement()}
          {activeTab === 'scores' && renderScoreManagement()}
          {activeTab === 'stats' && renderStats()}
          {activeTab === 'settings' && renderSettings()}
        </main>
      </div>
    </div>
  );
};

export default AdminPanel;