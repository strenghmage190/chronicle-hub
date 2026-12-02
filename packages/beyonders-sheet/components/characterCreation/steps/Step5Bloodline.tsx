import React from 'react';

interface Step5BloodlineProps {
    bloodlines: any[];
    selectedBloodline: string;
    setSelectedBloodline: (value: string) => void;
}

export const Step5Bloodline: React.FC<Step5BloodlineProps> = ({
    bloodlines,
    selectedBloodline,
    setSelectedBloodline
}) => {
    return (
        <div className="wizard-step-content bloodline-step">
            <h2 className="step-title">Linhagem do Personagem</h2>
            <p className="step-description">
                Você herdou seu poder ou tropeçou nele? Escolher uma Linhagem concede privilégios poderosos,
                mas impõe Maldições permanentes. Linhagens são adquiridas com Pontos de Bônus (PB) na criação.
            </p>

            <div className="bloodlines-grid">
                {bloodlines.map(bloodline => (
                    <div
                        key={bloodline.id}
                        className={`bloodline-card ${selectedBloodline === bloodline.id ? 'selected' : ''}`}
                        onClick={() => setSelectedBloodline(bloodline.id)}
                    >
                        <div className="bloodline-header">
                            <h3>{bloodline.name}</h3>
                            {bloodline.cost > 0 && (
                                <span className="bloodline-cost">{bloodline.cost} PB</span>
                            )}
                        </div>
                        <p className="bloodline-description">{bloodline.description}</p>

                        {bloodline.privileges.length > 0 && (
                            <div className="bloodline-privileges">
                                <strong>Privilégios:</strong>
                                <ul>
                                    {bloodline.privileges.slice(0, 2).map((priv: string, idx: number) => (
                                        <li key={idx}>{priv}</li>
                                    ))}
                                </ul>
                                {bloodline.privileges.length > 2 && (
                                    <p className="bloodline-more-note">+{bloodline.privileges.length - 2} no livro</p>
                                )}
                            </div>
                        )}

                        {bloodline.curses.length > 0 && (
                            <div className="bloodline-curses">
                                <strong>Maldições:</strong>
                                <ul>
                                    {bloodline.curses.slice(0, 1).map((curse: string, idx: number) => (
                                        <li key={idx}>{curse}</li>
                                    ))}
                                </ul>
                                {bloodline.curses.length > 1 && (
                                    <p className="bloodline-more-note">+{bloodline.curses.length - 1} no livro</p>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};
