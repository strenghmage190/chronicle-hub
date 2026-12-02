import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  GlossaryItem,
  DAMAGE_TYPES_GLOSSARY,
  CONDITIONS_GLOSSARY,
  findGlossaryItem,
} from '../../data/glossaryData';
import { parseAbilityMechanics } from '../../utils/abilityMechanicsParser';
import {
  Flame,
  Snowflake,
  Ghost,
  Zap,
  FlaskConical,
  Brain,
  Sun,
  Skull,
  Droplets,
  Sparkles,
  Scale,
  Globe,
  Shield,
  Activity,
  Eye,
  Crosshair,
  Swords,
  AlertTriangle,
  Lock,
  Moon,
  Heart,
  Ban,
  Anchor,
  VolumeX,
  Search,
  BookOpen,
  X,
  Layers,
} from 'lucide-react';
import './glossary.css';

interface GlossaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialItem?: GlossaryItem | string;
}

export const renderGlossaryIcon = (iconType?: string, size: number = 18) => {
  switch (iconType) {
    case 'flame': return <Flame size={size} />;
    case 'snowflake': return <Snowflake size={size} />;
    case 'ghost': return <Ghost size={size} />;
    case 'zap': return <Zap size={size} />;
    case 'flask': return <FlaskConical size={size} />;
    case 'brain': return <Brain size={size} />;
    case 'sun': return <Sun size={size} />;
    case 'skull': return <Skull size={size} />;
    case 'droplet': return <Droplets size={size} />;
    case 'sparkles': return <Sparkles size={size} />;
    case 'scale': return <Scale size={size} />;
    case 'globe': return <Globe size={size} />;
    case 'shield': return <Shield size={size} />;
    case 'activity': return <Activity size={size} />;
    case 'eye': return <Eye size={size} />;
    case 'crosshair': return <Crosshair size={size} />;
    case 'swords': return <Swords size={size} />;
    case 'alert': return <AlertTriangle size={size} />;
    case 'lock': return <Lock size={size} />;
    case 'moon': return <Moon size={size} />;
    case 'heart': return <Heart size={size} />;
    case 'ban': return <Ban size={size} />;
    case 'anchor': return <Anchor size={size} />;
    case 'volume-x': return <VolumeX size={size} />;
    default: return <BookOpen size={size} />;
  }
};

type CategoryFilter = 'all' | 'damage' | 'condition';

export const GlossaryModal: React.FC<GlossaryModalProps> = ({ isOpen, onClose, initialItem }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<GlossaryItem | undefined>();
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');

  // Resolve item alvo prioritariamente com base na prop inicial fornecida
  useEffect(() => {
    if (!isOpen) return;

    if (typeof initialItem === 'object' && initialItem) {
      setSelectedItem(initialItem);
      setActiveCategory(initialItem.category === 'damage' ? 'damage' : 'condition');
    } else if (typeof initialItem === 'string' && initialItem.trim()) {
      const parsed = parseAbilityMechanics(initialItem);
      const target = parsed.matchedDamageInfo || parsed.matchedConditionInfo || findGlossaryItem(initialItem);
      const finalItem = target || Object.values(DAMAGE_TYPES_GLOSSARY)[0];
      setSelectedItem(finalItem);
      setActiveCategory(finalItem.category === 'damage' ? 'damage' : 'condition');
    } else {
      setSelectedItem(Object.values(DAMAGE_TYPES_GLOSSARY)[0]);
      setActiveCategory('all');
    }
  }, [isOpen, initialItem]);

  if (!isOpen) return null;

  const damageItems = Object.values(DAMAGE_TYPES_GLOSSARY);
  const conditionItems = Object.values(CONDITIONS_GLOSSARY);

  const filterBySearch = (items: GlossaryItem[]) => {
    if (!searchTerm.trim()) return items;
    const q = searchTerm.toLowerCase();
    return items.filter(
      item => item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
    );
  };

  const filteredDamage = filterBySearch(damageItems);
  const filteredConditions = filterBySearch(conditionItems);

  const itemToDisplay =
    selectedItem ||
    (activeCategory === 'condition' ? filteredConditions[0] : filteredDamage[0]) ||
    damageItems[0];

  const modalContent = (
    <div className="glossary-modal-overlay" onClick={onClose}>
      <div className="glossary-modal-container" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="glossary-modal-header">
          <div className="glossary-modal-title">
            <span className="glossary-modal-icon" style={{ color: itemToDisplay.color }}>
              {renderGlossaryIcon(itemToDisplay.iconType, 22)}
            </span>
            <h3>{itemToDisplay.name}</h3>
          </div>
          <button className="glossary-modal-close" onClick={onClose} aria-label="Fechar modal">
            <X size={20} />
          </button>
        </div>

        {/* Content Body */}
        <div className="glossary-modal-body">
          {/* Main Info Card */}
          <div
            className="glossary-active-card"
            style={{
              borderColor: itemToDisplay.badgeBorder,
              boxShadow: `0 0 24px ${itemToDisplay.badgeBg}`,
            }}
          >
            <div className="glossary-card-badge" style={{ backgroundColor: itemToDisplay.color }}>
              {itemToDisplay.category === 'damage' ? 'Tipo de Dano' : 'Condição de Combate'}
            </div>

            <p className="glossary-card-desc">{itemToDisplay.description}</p>

            <div className="glossary-section-box">
              <span className="glossary-box-label">
                <Zap size={14} /> Efeito Mecânico:
              </span>
              <p className="glossary-box-text">{itemToDisplay.mechanicalEffect}</p>
            </div>

            {itemToDisplay.removalOrMitigation && (
              <div className="glossary-section-box mitigation">
                <span className="glossary-box-label">
                  <Shield size={14} /> Como Remover / Mitigar:
                </span>
                <p className="glossary-box-text">{itemToDisplay.removalOrMitigation}</p>
              </div>
            )}
          </div>

          {/* Search & Category Filter Section */}
          <div className="glossary-search-section">
            <div className="glossary-filter-toolbar">
              {/* Filter Tabs */}
              <div className="glossary-category-tabs">
                <button
                  type="button"
                  className={`glossary-tab-btn ${activeCategory === 'all' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('all')}
                >
                  <Layers size={13} /> Todos ({damageItems.length + conditionItems.length})
                </button>
                <button
                  type="button"
                  className={`glossary-tab-btn damage-tab ${activeCategory === 'damage' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('damage')}
                >
                  <Swords size={13} /> Tipos de Dano ({damageItems.length})
                </button>
                <button
                  type="button"
                  className={`glossary-tab-btn condition-tab ${activeCategory === 'condition' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('condition')}
                >
                  <Zap size={13} /> Condições ({conditionItems.length})
                </button>
              </div>

              {/* Search input */}
              <div className="glossary-search-wrapper">
                <Search className="search-icon" size={14} />
                <input
                  type="text"
                  className="glossary-search-input"
                  placeholder="Pesquisar regra..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Separated Tags Grid */}
            <div className="glossary-grouped-lists">
              {(activeCategory === 'all' || activeCategory === 'damage') && filteredDamage.length > 0 && (
                <div className="glossary-group-block">
                  <div className="glossary-group-header damage-header">
                    <Swords size={14} />
                    <span>TIPOS DE DANO ({filteredDamage.length})</span>
                  </div>
                  <div className="glossary-tags-grid">
                    {filteredDamage.map(item => (
                      <button
                        key={item.id}
                        type="button"
                        className={`glossary-tag-btn ${itemToDisplay.id === item.id ? 'active' : ''}`}
                        onClick={() => setSelectedItem(item)}
                        style={{
                          borderColor: itemToDisplay.id === item.id ? item.color : 'rgba(197, 160, 89, 0.25)',
                        }}
                      >
                        <span style={{ color: item.color, display: 'flex', alignItems: 'center' }}>
                          {renderGlossaryIcon(item.iconType, 13)}
                        </span>
                        <span>{item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(activeCategory === 'all' || activeCategory === 'condition') && filteredConditions.length > 0 && (
                <div className="glossary-group-block">
                  <div className="glossary-group-header condition-header">
                    <Zap size={14} />
                    <span>CONDIÇÕES DE COMBATE ({filteredConditions.length})</span>
                  </div>
                  <div className="glossary-tags-grid">
                    {filteredConditions.map(item => (
                      <button
                        key={item.id}
                        type="button"
                        className={`glossary-tag-btn ${itemToDisplay.id === item.id ? 'active' : ''}`}
                        onClick={() => setSelectedItem(item)}
                        style={{
                          borderColor: itemToDisplay.id === item.id ? item.color : 'rgba(197, 160, 89, 0.25)',
                        }}
                      >
                        <span style={{ color: item.color, display: 'flex', alignItems: 'center' }}>
                          {renderGlossaryIcon(item.iconType, 13)}
                        </span>
                        <span>{item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.querySelector(".beyonders-sheet") ?? document.body);
};
