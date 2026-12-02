import { Rating } from "../Rating";
import { getBeyondersFactionEmblemSrc } from "@/lib/systems/beyondersAssets";
import { BeyondersCrest } from "@/components/ui/BeyondersCrest";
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
        <div className="space-y-4">
            <h2 className="font-display text-2xl text-[#dfbf85]">Afiliações</h2>
            <p className="text-sm leading-relaxed text-slate-300">
                Escolha sua afiliação para receber deveres, restrições e, crucialmente, definir a progressão de
                seu Status dentro dela. Sua hierarquia depende da organização.
                {selectedAffiliation !== 'none' && ' Você recebe 1 ponto gratuito de Status.'}
                {isHumanMundaneStart && ' No início Mundano, o status de afiliação é limitado a 1.'}
            </p>

            <div>
                <h3>Escolha uma Organização</h3>
                <div className="grid items-start gap-3 sm:grid-cols-2">
                    {affiliations.map(affiliation => (
                        <article
                            key={affiliation.id}
                            className={`rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3 ${selectedAffiliation === affiliation.id ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}

                        >
                            <div>
                                <button type="button" aria-pressed={selectedAffiliation === affiliation.id} onClick={() => {
                                const freeFromBloodline = selectedBloodline === 'augustus' ? 3 : 0;
                                const freeFromAffiliation = affiliation.id !== 'none' ? 1 : 0;
                                let baseFreeStatus = Math.max(freeFromBloodline, freeFromAffiliation);
                                if (isHumanMundaneStart) {
                                    baseFreeStatus = Math.min(baseFreeStatus, 1);
                                }

                                setSelectedAffiliation(affiliation.id);
                                setAffiliationStatus(baseFreeStatus);
                                setBackgrounds((prev: any) => ({ ...prev, status: baseFreeStatus }));
                            }} className="flex w-full items-center gap-3 text-left font-display text-lg text-amber-100"><BeyondersCrest src={getBeyondersFactionEmblemSrc(affiliation.id)} kind="faction" name={affiliation.name} />{affiliation.name}</button>
                                {affiliation.id !== 'none' && (
                                    <span className={affiliation.type === "orthodox" ? "text-xs text-amber-300" : "text-xs text-rose-300"}>{affiliation.type === 'orthodox' ? 'Ortodoxa' : 'Secreta'}</span>
                                )}
                            </div>
                            <p>{affiliation.description}</p>

                            {affiliation.duties.length > 0 && (
                                <details className="text-sm text-slate-300"><summary className="cursor-pointer font-semibold">Deveres</summary>
                                    <ul className="list-disc space-y-1 pl-5">
                                        {affiliation.duties.map((duty: string, idx: number) => (
                                            <li key={idx}>{duty}</li>
                                        ))}
                                    </ul>
                            </details>
                            )}
                        </article>
                    ))}
                </div>
            </div>

            {selectedAffiliation !== 'none' && (
                <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                    <h3>Nível de Status na Organização</h3>
                    <p>
                        Você tem 1 ponto gratuito. Use pontos de Antecedentes para aumentar até o nível 5.
                    </p>

                    <Rating name="Status" value={affiliationStatus} min={1} max={isHumanMundaneStart ? 1 : 5} onChange={next => {
                        setAffiliationStatus(next);
                        setBackgrounds((prev: any) => ({ ...prev, status: next }));
                    }} />

                    {affiliations.find(a => a.id === selectedAffiliation)?.statusBenefits.find((sb: any) => sb.status === affiliationStatus) && (
                        <div className="space-y-2 text-sm text-amber-100">
                            <h4>
                                Nível {affiliationStatus}: {affiliations.find(a => a.id === selectedAffiliation)!.statusBenefits.find((sb: any) => sb.status === affiliationStatus)!.title}
                            </h4>
                            <p>
                                {affiliations.find(a => a.id === selectedAffiliation)!.statusBenefits.find((sb: any) => sb.status === affiliationStatus)!.description}
                            </p>
                            <ul className="list-disc space-y-1 pl-5">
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
