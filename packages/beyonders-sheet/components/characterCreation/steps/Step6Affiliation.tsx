import React from 'react';

interface Step6AffiliationProps {
    affiliations: any[];
    selectedAffiliation: string;
    setSelectedAffiliation: (value: string) => void;
    selectedBloodline: string;
    isHumanMundaneStart: boolean;
    affiliationStatus: number;
    setAffiliationStatus: (value: number | ((prev: number) => number)) => void;
    setBackgrounds: (value: any | ((prev: any) => any)) => void;
}

export const Step6Affiliation: React.FC<Step6AffiliationProps> = ({
    affiliations,
    selectedAffiliation,
    setSelectedAffiliation,
    selectedBloodline,
    isHumanMundaneStart,
    affiliationStatus,
    setAffiliationStatus,
    setBackgrounds
}) => {
    return (
        <div className="wizard-step-content affiliation-step">
            <h2 className="step-title">Afiliações</h2>
            <p className="step-description">
                Escolha sua afiliação para receber deveres, restrições e, crucialmente, definir a progressão de
                seu Status dentro dela. Sua hierarquia depende da organização.
                {selectedAffiliation !== 'none' && ' Você recebe 1 ponto gratuito de Status.'}
                {isHumanMundaneStart && ' No início Mundano, o status de afiliação é limitado a 1.'}
            </p>

            <div className="affiliation-selection">
                <h3>Escolha uma Organização</h3>
                <div className="affiliations-grid">
                    {affiliations.map(affiliation => (
                        <div
                            key={affiliation.id}
                            className={`affiliation-card ${selectedAffiliation === affiliation.id ? 'selected' : ''}`}
                            onClick={() => {
                                const freeFromBloodline = selectedBloodline === 'augustus' ? 3 : 0;
                                const freeFromAffiliation = affiliation.id !== 'none' ? 1 : 0;
                                let baseFreeStatus = Math.max(freeFromBloodline, freeFromAffiliation);
                                if (isHumanMundaneStart) {
                                    baseFreeStatus = Math.min(baseFreeStatus, 1);
                                }

                                setSelectedAffiliation(affiliation.id);
                                setAffiliationStatus(baseFreeStatus);
                                setBackgrounds((prev: any) => ({ ...prev, status: baseFreeStatus }));
                            }}
                        >
                            <div className="affiliation-header">
                                <h4>{affiliation.name}</h4>
                                {affiliation.type !== 'orthodox' && (
                                    <span className="affiliation-badge secret">Secreta</span>
                                )}
                            </div>
                            <p>{affiliation.description}</p>

                            {affiliation.duties.length > 0 && (
                                <div className="affiliation-duties">
                                    <strong>Deveres:</strong>
                                    <ul>
                                        {affiliation.duties.slice(0, 2).map((duty: string, idx: number) => (
                                            <li key={idx}>{duty}</li>
                                        ))}
                                    </ul>
                                    {affiliation.duties.length > 2 && (
                                        <p className="affiliation-more-note">+{affiliation.duties.length - 2} no livro</p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {selectedAffiliation !== 'none' && (
                <div className="status-selection">
                    <h3>Nível de Status na Organização</h3>
                    <p className="status-info">
                        Você tem 1 ponto gratuito. Use pontos de Antecedentes para aumentar até o nível 5.
                    </p>

                    <div className="status-controls">
                        <button
                            className="status-btn minus"
                            onClick={() => {
                                setAffiliationStatus((prevStatus) => {
                                    if (isHumanMundaneStart) return prevStatus;
                                    if (prevStatus <= 1) return prevStatus;
                                    const nextStatus = prevStatus - 1;
                                    setBackgrounds((prev: any) => ({ ...prev, status: nextStatus }));
                                    return nextStatus;
                                });
                            }}
                            disabled={isHumanMundaneStart || affiliationStatus <= 1}
                        >
                            −
                        </button>
                        <div className="status-display">
                            <span className="status-value">{affiliationStatus}</span>
                            <span className="status-dots">{'●'.repeat(affiliationStatus)}{'○'.repeat(5 - affiliationStatus)}</span>
                        </div>
                        <button
                            className="status-btn plus"
                            onClick={() => {
                                setAffiliationStatus((prevStatus) => {
                                    const maxStatus = isHumanMundaneStart ? 1 : 5;
                                    if (prevStatus >= maxStatus) return prevStatus;
                                    const nextStatus = prevStatus + 1;
                                    setBackgrounds((prev: any) => ({ ...prev, status: nextStatus }));
                                    return nextStatus;
                                });
                            }}
                            disabled={affiliationStatus >= (isHumanMundaneStart ? 1 : 5)}
                        >
                            +
                        </button>
                    </div>

                    {affiliations.find(a => a.id === selectedAffiliation)?.statusBenefits.find((sb: any) => sb.status === affiliationStatus) && (
                        <div className="status-benefits">
                            <h4>
                                Nível {affiliationStatus}: {affiliations.find(a => a.id === selectedAffiliation)!.statusBenefits.find((sb: any) => sb.status === affiliationStatus)!.title}
                            </h4>
                            <p className="status-desc">
                                {affiliations.find(a => a.id === selectedAffiliation)!.statusBenefits.find((sb: any) => sb.status === affiliationStatus)!.description}
                            </p>
                            <ul>
                                {affiliations.find(a => a.id === selectedAffiliation)!.statusBenefits.find((sb: any) => sb.status === affiliationStatus)!.benefits.map((benefit: string, idx: number) => (
                                    <li key={idx}>{benefit}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
