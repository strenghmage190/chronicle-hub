import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { AgentData, CustomizationSettings } from '../../../types';
import { initialAgentData } from '../../../constants';
import { ImageCropModal } from './ImageCropModal';
import useEscapeClose from '../../../components/modals/useEscapeClose';
import { generateSmartButtonColor, getContrastColor } from '../../../utils/colorUtils';
import { sanitizeImageUrl } from '../../../utils/imageUtils';

interface CustomizationModalProps {
    isOpen: boolean;
    onClose: () => void;
    agent: AgentData;
    uploadAvatar: (file: File) => Promise<string>;
    onUpdateAgent: (updatedData: Partial<AgentData> | { field: string; file: File }) => void;
}

type AvatarField = 'avatarHealthy' | 'avatarHurt' | 'avatarDisturbed' | 'avatarInsane';

export const CustomizationModal: React.FC<CustomizationModalProps> = ({
    isOpen,
    onClose,
    agent,
    onUpdateAgent,
    uploadAvatar,
}) => {
    // State for customization settings
    const [settings, setSettings] = useState<CustomizationSettings>(
        agent?.customization || initialAgentData.customization
    );
    const [color, setColor] = useState(agent?.character?.pathwayColor || initialAgentData.character.pathwayColor);
    const [isPrivate, setIsPrivate] = useState<boolean>(!!agent?.isPrivate);

    // State for avatar uploads
    const [previewUrls, setPreviewUrls] = useState<Record<AvatarField, string>>({
        avatarHealthy: '',
        avatarHurt: '',
        avatarDisturbed: '',
        avatarInsane: '',
    });

    // State for crop modal
    const [cropModalOpen, setCropModalOpen] = useState(false);
    const [currentCropFile, setCurrentCropFile] = useState<File | null>(null);
    const [currentCropField, setCurrentCropField] = useState<AvatarField | null>(null);

    // Upload progress tracking
    const [uploadingField, setUploadingField] = useState<AvatarField | null>(null);
    const [error, setError] = useState<string | null>(null);

    // File input references
    const fileInputRefs = {
        avatarHealthy: useRef<HTMLInputElement>(null),
        avatarHurt: useRef<HTMLInputElement>(null),
        avatarDisturbed: useRef<HTMLInputElement>(null),
        avatarInsane: useRef<HTMLInputElement>(null),
    };

    /**
     * Generates a preview URL for an avatar path (handles both local and remote)
     */
    const getPreviewUrl = useCallback(async (url: string): Promise<string> => {
        if (!url) return '';

        return url;
    }, []);

    /**
     * Load preview URLs when modal opens
     */
    useEffect(() => {
        if (!isOpen) return;

        console.log('[CustomizationModal] Modal opened, generating preview URLs');
        setSettings(agent?.customization || initialAgentData.customization);
        setColor(agent?.character?.pathwayColor || initialAgentData.character.pathwayColor);
        setIsPrivate(!!agent?.isPrivate);
        setError(null);

        const generatePreviews = async () => {
            const fields: AvatarField[] = ['avatarHealthy', 'avatarHurt', 'avatarDisturbed', 'avatarInsane'];
            const newPreviews: Record<AvatarField, string> = {
                avatarHealthy: '',
                avatarHurt: '',
                avatarDisturbed: '',
                avatarInsane: '',
            };

            for (const field of fields) {
                const url = agent?.customization?.[field] || '';
                if (url) {
                    newPreviews[field] = await getPreviewUrl(url);
                }
            }

            setPreviewUrls(newPreviews);
        };

        generatePreviews();
    }, [isOpen, agent, getPreviewUrl]);

    // Close modal on Escape
    useEscapeClose(isOpen, onClose);

    /**
     * Handle file selection - opens crop modal
     */
    const handleFileChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>, field: AvatarField) => {
            try {
                const file = e.target.files?.[0];
                if (!file) return;

                // Validate file type
                if (!file.type.startsWith('image/')) {
                    setError('Por favor, selecione um arquivo de imagem válido');
                    return;
                }

                // Validate file size (10MB max for avatars)
                if (file.size > 10 * 1024 * 1024) {
                    setError('A imagem deve ter menos de 10MB');
                    return;
                }

                console.log(`[CustomizationModal] File selected for ${field}:`, file.name);
                setCurrentCropFile(file);
                setCurrentCropField(field);
                setCropModalOpen(true);
                setError(null);
            } catch (e) {
                console.error('[CustomizationModal] Error selecting file:', e);
                setError(`Erro ao selecionar arquivo: ${String(e)}`);
            }
        },
        []
    );

    /**
     * Handle crop confirmation - upload cropped image
     */
    const handleCropConfirm = useCallback(
        async (croppedBlob: Blob) => {
            if (!currentCropField || !agent?.id) {
                setError('Erro interno: campo ou agente inválido');
                return;
            }

            try {
                setUploadingField(currentCropField);
                setError(null);

                // Convert blob to File as highly optimized WebP
                const croppedFile = new File(
                    [croppedBlob],
                    `cropped-${currentCropField}.webp`,
                    { type: 'image/webp' }
                );

                console.log(`[CustomizationModal] Uploading ${currentCropField}`);

                // Upload to storage
                const filePath = await uploadAvatar(croppedFile);

                console.log(`[CustomizationModal] Upload successful: ${filePath}`);

                // Update settings with new path
                setSettings(prev => ({
                    ...prev,
                    [currentCropField]: filePath,
                }));

                // Generate public URL for preview
                const publicUrl = await getPreviewUrl(filePath);
                console.log(`[CustomizationModal] Generated preview URL: ${publicUrl}`);

                setPreviewUrls(prev => ({
                    ...prev,
                    [currentCropField]: publicUrl,
                }));

                // Close crop modal
                setCropModalOpen(false);
                setCurrentCropFile(null);
                setCurrentCropField(null);
            } catch (e) {
                console.error('[CustomizationModal] Upload error:', e);
                setError(`Erro ao enviar imagem: ${String(e)}`);
            } finally {
                setUploadingField(null);
            }
        },
        [agent?.id, currentCropField]
    );

    /**
     * Handle crop cancellation
     */
    const handleCropCancel = useCallback(() => {
        console.log('[CustomizationModal] Crop cancelled');
        setCropModalOpen(false);
        setCurrentCropFile(null);
        setCurrentCropField(null);
    }, []);

    /**
     * Update a customization setting
     */
    const handleSettingChange = useCallback(
        (field: keyof CustomizationSettings, value: any) => {
            setSettings(prev => ({
                ...prev,
                [field]: value,
            }));
        },
        []
    );

    /**
     * Save all changes and close modal
     */
    const handleSave = () => {
        onUpdateAgent({ customization: settings, character: { pathwayColor: color } as any });
        onClose();
    };

    const renderAvatarInput = (field: AvatarField, label: string) => {
        const sanitizedPreview = sanitizeImageUrl(previewUrls[field]);
        const hasImage = !!previewUrls[field];
        return (
        <div className="avatar-upload-section" key={field}>
            <span className="avatar-label">
                {label}
                <span className={`avatar-status-badge ${hasImage ? 'has-image' : 'no-image'}`}>
                    {hasImage ? '✓ definido' : '+ adicionar'}
                </span>
            </span>
            <div className="avatar-preview-container">
                <div className="avatar-preview-wrapper">
                    <div
                        className="avatar-preview"
                        style={{
                            backgroundImage: sanitizedPreview ? `url("${sanitizedPreview}")` : undefined,
                        }}
                        role="button"
                        tabIndex={0}
                    >
                        {uploadingField === field ? (
                            <span className="upload-loading-text">⏳ Enviando...</span>
                        ) : !hasImage ? (
                            <span className="avatar-placeholder-icon">🖼️</span>
                        ) : null}
                    </div>
                    <div className="avatar-preview-overlay">
                        <span>📷</span>
                        <small>{hasImage ? 'Alterar' : 'Adicionar'}</small>
                    </div>
                </div>
                <div className="avatar-input-controls">
                    <label
                        className={`upload-btn${uploadingField !== null ? ' upload-btn-disabled' : ''}`}
                        style={{ position: 'relative', overflow: 'hidden' }}
                    >
                        {uploadingField === field ? '⏳ Enviando...' : '📁 Carregar Arquivo'}
                        <input
                            type="file"
                            ref={fileInputRefs[field]}
                            style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%', fontSize: 0 }}
                            accept="image/*"
                            onChange={(e) => handleFileChange(e, field)}
                            disabled={uploadingField !== null}
                        />
                    </label>
                    <p className="upload-hint">JPG, PNG, WebP · máx. 10 MB</p>
                </div>
            </div>
        </div>
        );
    };

    if (!isOpen) return null;

    const modalContent = (
        <>
            <div className="modal-overlay" onClick={onClose}>
                <div className="modal-content" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Personalização da Ficha">
                    <style>{`
                        .modal-overlay {
                            position: fixed;
                            top: 0;
                            left: 0;
                            right: 0;
                            bottom: 0;
                            background: rgba(0, 0, 0, 0.75);
                            backdrop-filter: blur(4px);
                            -webkit-backdrop-filter: blur(4px);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            z-index: 20000;
                            padding: 16px;
                        }

                        .modal-content {
                            background: linear-gradient(160deg, #18181b 0%, #141416 100%);
                            border: 1px solid rgba(255, 255, 255, 0.08);
                            border-radius: 18px;
                            max-width: 740px;
                            width: 100%;
                            max-height: 90vh;
                            display: flex;
                            flex-direction: column;
                            box-shadow: 0 24px 60px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255,255,255,0.03);
                            overflow: hidden;
                        }

                        .modal-scrollable-body {
                            overflow-y: auto;
                            flex: 1;
                            overscroll-behavior: contain;
                        }

                        .modal-scrollable-body::-webkit-scrollbar {
                            width: 4px;
                        }
                        .modal-scrollable-body::-webkit-scrollbar-track {
                            background: transparent;
                        }
                        .modal-scrollable-body::-webkit-scrollbar-thumb {
                            background: rgba(255,255,255,0.12);
                            border-radius: 2px;
                        }

                        .modal-header {
                            display: flex;
                            justify-content: space-between;
                            align-items: flex-start;
                            padding: 22px 24px 18px;
                            border-bottom: 1px solid rgba(255, 255, 255, 0.06);
                            gap: 16px;
                            flex-shrink: 0;
                            background: linear-gradient(180deg, rgba(139,92,246,0.06) 0%, transparent 100%);
                        }

                        .modal-header h3 {
                            margin: 0;
                            font-size: 19px;
                            font-weight: 700;
                            color: #f4f4f5;
                            letter-spacing: -0.2px;
                        }

                        .modal-subtitle {
                            margin: 5px 0 0;
                            color: #71717a;
                            font-size: 13px;
                            line-height: 1.45;
                        }

                        .close-modal-btn {
                            background: rgba(255,255,255,0.05);
                            border: 1px solid rgba(255,255,255,0.07);
                            color: #71717a;
                            font-size: 20px;
                            cursor: pointer;
                            padding: 0;
                            width: 34px;
                            height: 34px;
                            border-radius: 8px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            transition: all 0.15s;
                            flex-shrink: 0;
                        }

                        .close-modal-btn:hover {
                            background: rgba(255,255,255,0.1);
                            color: #f4f4f5;
                        }

                        .customization-modal-body {
                            padding: 20px 24px;
                            display: flex;
                            flex-direction: column;
                            gap: 16px;
                        }

                        .customization-section {
                            display: flex;
                            flex-direction: column;
                            gap: 14px;
                            padding: 16px;
                            background: rgba(255, 255, 255, 0.025);
                            border: 1px solid rgba(255, 255, 255, 0.06);
                            border-radius: 14px;
                            transition: border-color 0.2s;
                        }

                        .customization-section:focus-within {
                            border-color: rgba(139, 92, 246, 0.25);
                        }

                        .section-header {
                            display: flex;
                            align-items: center;
                            gap: 8px;
                        }

                        .section-icon {
                            font-size: 15px;
                            line-height: 1;
                        }

                        .customization-section h4 {
                            margin: 0;
                            font-size: 12px;
                            font-weight: 700;
                            color: #a1a1aa;
                            text-transform: uppercase;
                            letter-spacing: 0.7px;
                        }

                        .section-description {
                            margin: -4px 0 0;
                            color: #52525b;
                            font-size: 12px;
                            line-height: 1.5;
                        }

                        .form-group {
                            display: flex;
                            flex-direction: column;
                            gap: 8px;
                        }

                        .form-group > label {
                            font-size: 13px;
                            color: #a1a1aa;
                            font-weight: 500;
                        }

                        .pathway-color-picker {
                            flex: 1;
                            height: 44px;
                            border: 1px solid rgba(255,255,255,0.08);
                            border-radius: 10px;
                            cursor: pointer;
                            background: none;
                            padding: 3px;
                        }

                        .form-row {
                            display: flex;
                            gap: 10px;
                            align-items: center;
                        }

                        .avatar-grid {
                            display: grid;
                            grid-template-columns: repeat(2, minmax(0, 1fr));
                            gap: 10px;
                        }

                        .avatar-upload-section {
                            display: flex;
                            flex-direction: column;
                            gap: 10px;
                            padding: 12px;
                            background: rgba(0, 0, 0, 0.25);
                            border: 1px solid rgba(255,255,255,0.05);
                            border-radius: 10px;
                            transition: border-color 0.2s;
                        }

                        .avatar-upload-section:hover {
                            border-color: rgba(139, 92, 246, 0.2);
                        }

                        .avatar-label {
                            font-size: 11px;
                            color: #71717a;
                            font-weight: 600;
                            text-transform: uppercase;
                            letter-spacing: 0.5px;
                            display: flex;
                            align-items: center;
                            gap: 6px;
                        }

                        .avatar-status-badge {
                            display: inline-flex;
                            align-items: center;
                            gap: 3px;
                            font-size: 10px;
                            font-weight: 600;
                            padding: 2px 6px;
                            border-radius: 99px;
                            text-transform: none;
                            letter-spacing: 0;
                        }

                        .avatar-status-badge.has-image {
                            background: rgba(16, 185, 129, 0.12);
                            color: #34d399;
                            border: 1px solid rgba(16, 185, 129, 0.2);
                        }

                        .avatar-status-badge.no-image {
                            background: rgba(255,255,255,0.04);
                            color: #52525b;
                            border: 1px solid rgba(255,255,255,0.06);
                        }

                        .avatar-preview-container {
                            display: flex;
                            gap: 12px;
                            align-items: flex-start;
                        }

                        .avatar-preview-wrapper {
                            position: relative;
                            flex-shrink: 0;
                        }

                        .avatar-preview {
                            width: 100px;
                            height: 100px;
                            border: 2px dashed rgba(255,255,255,0.12);
                            border-radius: 10px;
                            background: #111113;
                            background-size: cover;
                            background-position: center;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            cursor: pointer;
                            transition: all 0.2s;
                            overflow: hidden;
                        }

                        .avatar-preview:hover {
                            border-color: rgba(139, 92, 246, 0.5);
                            border-style: solid;
                        }

                        .avatar-preview-overlay {
                            position: absolute;
                            inset: 0;
                            background: rgba(0,0,0,0.65);
                            border-radius: 10px;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            justify-content: center;
                            gap: 3px;
                            opacity: 0;
                            transition: opacity 0.2s;
                            cursor: pointer;
                            pointer-events: none;
                        }

                        .avatar-preview-wrapper:hover .avatar-preview-overlay {
                            opacity: 1;
                        }

                        .avatar-preview-overlay span {
                            font-size: 20px;
                            line-height: 1;
                        }

                        .avatar-preview-overlay small {
                            font-size: 10px;
                            color: rgba(255,255,255,0.8);
                            font-weight: 600;
                        }

                        .avatar-placeholder-icon {
                            font-size: 28px;
                            opacity: 0.25;
                            user-select: none;
                        }

                        .upload-loading-text {
                            font-size: 11px;
                            color: #8b5cf6;
                            font-weight: 600;
                            display: flex;
                            align-items: center;
                            gap: 4px;
                        }

                        .avatar-input-controls {
                            display: flex;
                            flex-direction: column;
                            gap: 8px;
                            flex: 1;
                            justify-content: center;
                        }

                        .upload-btn {
                            background: linear-gradient(135deg, #7c3aed, #8b5cf6);
                            color: #fff;
                            border: none;
                            padding: 9px 14px;
                            border-radius: 8px;
                            cursor: pointer;
                            font-size: 12px;
                            font-weight: 600;
                            transition: all 0.2s;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            gap: 5px;
                            box-shadow: 0 2px 8px rgba(139,92,246,0.3);
                            width: 100%;
                        }

                        .upload-btn:hover {
                            background: linear-gradient(135deg, #6d28d9, #7c3aed);
                            box-shadow: 0 4px 12px rgba(139,92,246,0.4);
                            transform: translateY(-1px);
                        }

                        .upload-btn:active {
                            transform: translateY(0);
                        }

                        .upload-btn-disabled {
                            opacity: 0.5 !important;
                            cursor: not-allowed !important;
                            pointer-events: none;
                        }

                        .upload-hint {
                            font-size: 10px;
                            color: #3f3f46;
                            text-align: center;
                            line-height: 1.4;
                        }

                        .toggle-row {
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                            padding: 10px 0;
                            border-bottom: 1px solid rgba(255,255,255,0.04);
                        }

                        .toggle-row:last-child {
                            border-bottom: none;
                            padding-bottom: 0;
                        }

                        .toggle-label-group {
                            display: flex;
                            flex-direction: column;
                            gap: 2px;
                        }

                        .toggle-label-group > label {
                            font-size: 14px;
                            color: #d4d4d8;
                            font-weight: 500;
                        }

                        .toggle-label-group small {
                            font-size: 11px;
                            color: #52525b;
                        }

                        .toggle-switch {
                            position: relative;
                            display: inline-flex;
                            width: 46px;
                            height: 26px;
                            cursor: pointer;
                            flex-shrink: 0;
                        }

                        .toggle-switch input {
                            opacity: 0;
                            width: 0;
                            height: 0;
                        }

                        .slider {
                            position: absolute;
                            top: 0;
                            left: 0;
                            right: 0;
                            bottom: 0;
                            background-color: #27272a;
                            border: 1px solid rgba(255,255,255,0.08);
                            border-radius: 13px;
                            transition: background-color 0.2s;
                        }

                        .slider:before {
                            content: '';
                            position: absolute;
                            width: 20px;
                            height: 20px;
                            left: 2px;
                            top: 2px;
                            background-color: white;
                            border-radius: 50%;
                            transition: transform 0.2s;
                            box-shadow: 0 1px 3px rgba(0,0,0,0.3);
                        }

                        .toggle-switch input:checked + .slider {
                            background-color: #8b5cf6;
                            border-color: rgba(139,92,246,0.3);
                        }

                        .toggle-switch input:checked + .slider:before {
                            transform: translateX(20px);
                        }

                        .modal-footer {
                            padding: 14px 24px;
                            border-top: 1px solid rgba(255, 255, 255, 0.06);
                            display: flex;
                            gap: 10px;
                            justify-content: flex-end;
                            flex-shrink: 0;
                            background: rgba(0,0,0,0.2);
                        }

                        .btn-secondary {
                            padding: 10px 18px;
                            border-radius: 8px;
                            border: 1px solid rgba(255,255,255,0.08);
                            background: rgba(255, 255, 255, 0.04);
                            color: #a1a1aa;
                            font-weight: 600;
                            cursor: pointer;
                            transition: all 0.15s;
                            font-size: 14px;
                        }

                        .btn-secondary:hover {
                            background: rgba(255,255,255,0.08);
                            color: #d4d4d8;
                        }

                        .btn-primary {
                            padding: 10px 22px;
                            border-radius: 8px;
                            border: none;
                            background: linear-gradient(135deg, #7c3aed, #8b5cf6);
                            color: #fff;
                            font-weight: 700;
                            cursor: pointer;
                            transition: all 0.15s;
                            font-size: 14px;
                            box-shadow: 0 2px 8px rgba(139,92,246,0.3);
                        }

                        .btn-primary:hover {
                            background: linear-gradient(135deg, #6d28d9, #7c3aed);
                            box-shadow: 0 4px 14px rgba(139,92,246,0.45);
                            transform: translateY(-1px);
                        }

                        .btn-primary:active {
                            transform: translateY(0);
                        }

                        .error-message {
                            background: rgba(239, 68, 68, 0.08);
                            border: 1px solid rgba(239, 68, 68, 0.3);
                            border-radius: 8px;
                            padding: 10px 14px;
                            color: #fca5a5;
                            font-size: 13px;
                            margin: 0 24px;
                        }

                        @media (max-width: 640px) {
                            .modal-overlay {
                                padding: 0;
                                align-items: flex-end;
                            }

                            .modal-content {
                                max-height: 92vh;
                                border-radius: 18px 18px 0 0;
                                max-width: 100%;
                            }

                            .modal-header {
                                padding: 18px 18px 14px;
                            }

                            .customization-modal-body {
                                padding: 16px 18px;
                            }

                            .modal-footer {
                                padding: 12px 18px;
                                padding-bottom: max(12px, env(safe-area-inset-bottom));
                            }

                            .error-message {
                                margin: 0 18px;
                            }

                            .avatar-grid {
                                grid-template-columns: 1fr;
                            }

                            .avatar-preview-container {
                                flex-direction: row;
                            }

                            .avatar-preview {
                                width: 80px;
                                height: 80px;
                            }
                        }

                        @media (max-width: 380px) {
                            .avatar-grid {
                                grid-template-columns: 1fr;
                            }
                        }
                    `}</style>

                    <div className="modal-header">
                        <div>
                            <h3>Personalização da Ficha</h3>
                            <p className="modal-subtitle">
                                Ajuste aparencia, avatars e integracoes do personagem em um unico lugar.
                            </p>
                        </div>
                        <button onClick={onClose} className="close-modal-btn" aria-label="Fechar">
                            &times;
                        </button>
                    </div>

                    {error && <div className="error-message" role="alert">{error}</div>}

                    <div className="modal-scrollable-body"><div className="customization-modal-body">
                        {/* Appearance Section */}
                        <div className="customization-section">
                            <div className="section-header">
                                <span className="section-icon">🎨</span>
                                <h4>Aparência</h4>
                            </div>
                            <p className="section-description">
                                Cor temática e avatars para cada estado do personagem.
                            </p>
                            <div className="form-group">
                                <label htmlFor="pathway-color">Cor Temática do Caminho</label>
                                <div className="form-row">
                                    <input
                                        id="pathway-color"
                                        type="color"
                                        className="pathway-color-picker"
                                        value={color}
                                        onChange={e => setColor(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        style={{
                                            background: generateSmartButtonColor(color),
                                            color: getContrastColor(generateSmartButtonColor(color)),
                                            border: 'none',
                                            padding: '8px 16px',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            fontSize: '13px',
                                            fontWeight: 600,
                                            transition: 'all 0.2s ease',
                                        }}
                                        title="Preview de como os botões aparecerão com a cor selecionada"
                                    >
                                        Preview Botão
                                    </button>
                                </div>
                                <div style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                                    A cor dos botões sera ajustada automaticamente para melhor legibilidade
                                </div>
                            </div>
                            <div className="avatar-grid">
                                {renderAvatarInput('avatarHealthy', 'Avatar (Saudavel)')}
                                {renderAvatarInput('avatarHurt', 'Avatar (Ferido)')}
                                {renderAvatarInput('avatarDisturbed', 'Avatar (Perturbado)')}
                                {renderAvatarInput('avatarInsane', 'Avatar (Insano)')}
                            </div>
                        </div>

                        <div className="customization-section">
                            <div className="toggle-row">
                                <div className="toggle-label-group">
                                    <label>Fonte para Dislexia</label>
                                    <small>Usa OpenDyslexic na ficha inteira</small>
                                </div>
                                <label className="toggle-switch">
                                    <input
                                        type="checkbox"
                                        checked={settings.useOpenDyslexicFont}
                                        onChange={e =>
                                            handleSettingChange('useOpenDyslexicFont', e.target.checked)
                                        }
                                    />
                                    <span className="slider"></span>
                                </label>
                            </div>
                        </div>
                    </div></div>

                    <div className="modal-footer">
                        <button className="btn-secondary" onClick={onClose}>Cancelar</button>
                        <button className="btn-primary" onClick={handleSave}>Salvar Alterações</button>
                    </div>
                </div>
            </div>

            {/* Crop Modal */}
            {cropModalOpen && currentCropFile && (
                <ImageCropModal
                    imageFile={currentCropFile}
                    onConfirm={handleCropConfirm}
                    onCancel={handleCropCancel}
                    aspectRatio={1}
                />
            )}
        </>
    );

    // Render the modal into document.body so it's positioned relative to the viewport
    // and not affected by parent stacking contexts or transforms.
    try {
        return createPortal(modalContent, document.querySelector(".beyonders-sheet") ?? document.body);
    } catch (e) {
        // If portal can't be created (eg. server-side rendering), fallback to inline render
        console.warn('[CustomizationModal] createPortal failed, falling back to inline render', e);
        return modalContent;
    }
};
