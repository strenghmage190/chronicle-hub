import React from 'react';
import { motion } from 'framer-motion';
import { AdvancementVerdict } from '../../types/advancement';
import { Button } from '../ui/Button';

interface VeredictScreenProps {
  verdict: AdvancementVerdict;
  totalSuccesses: number;
  corruption?: number;
  physicalDamage?: number;
  anomaly?: string;
  onFinish: () => void;
}


export const VeredictScreen: React.FC<VeredictScreenProps> = ({
  verdict,
  totalSuccesses,
  corruption,
  physicalDamage,
  anomaly,
  onFinish
}) => {
  const getVeredictData = () => {
    switch (verdict) {
      case 'sovereign':
      case 'divine':
        return {
          title: verdict === 'sovereign' ? 'Sucesso Soberano' : 'Sucesso Divino',
          desc: 'A ascensão foi perfeita. As impurezas foram expelidas e sua aura se estabilizou de forma majestosa.',
          color: '#c6a96e',
          icon: '✨',
          bg: 'bg-[radial-gradient(circle,_rgba(198,169,110,0.15)_0%,_transparent_70%)]'
        };
      case 'tainted':
      case 'tainted_survival':
        return {
          title: verdict === 'tainted' ? 'Sucesso Maculado' : 'Sobrevivência Maculada',
          desc: 'Você sobreviveu e ascendeu, mas a poção deixou cicatrizes. Algo mudou em sua natureza.',
          color: '#d97706',
          icon: '⚡',
          bg: 'bg-[radial-gradient(circle,_rgba(217,119,6,0.1)_0%,_transparent_70%)]'
        };
      case 'fail':
        return {
          title: 'Falha no Avanço',
          desc: 'Seu corpo rejeitou a mutação violentamente. A poção foi desperdiçada e sua alma clama por recuperação.',
          color: '#ff6b6b',
          icon: '❌',
          bg: 'bg-[radial-gradient(circle,_rgba(255,107,107,0.1)_0%,_transparent_70%)]'
        };
      case 'critical_fail':
      case 'the_fall':
        return {
          title: verdict === 'critical_fail' ? 'Falha Crítica' : 'A Queda',
          desc: 'A mente colapsou. O universo venceu. O que resta de você agora é um pesadelo profano.',
          color: '#7f1d1d',
          icon: '💀',
          bg: 'bg-[radial-gradient(circle,_rgba(127,29,29,0.2)_0%,_transparent_70%)]'
        };
      default:
        return { title: 'Resultado', desc: '', color: 'white', icon: '', bg: '' };
    }
  };

  const data = getVeredictData();

  const isSuccess = verdict === 'sovereign' || verdict === 'divine';
  const isCritical = verdict === 'critical_fail' || verdict === 'the_fall';
  const isTainted = verdict === 'tainted' || verdict === 'tainted_survival';
  const screenClass = isSuccess ? 'success' : isCritical ? 'critical-fail' : '';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      className={`veredict-screen flex flex-col items-center justify-center p-10 text-center min-h-[400px] ${data.bg} ${screenClass}`}
    >
      <div className="flex flex-col items-center max-w-[500px]">
        <div className={`text-[4rem] mb-5 ${isCritical ? 'veredict-icon-skull' : isSuccess ? 'veredict-icon-divine' : 'drop-shadow-[0_0_15px_currentColor]'}`}>{data.icon}</div>
        <h2 className={`veredict-title mb-5 ${isSuccess ? 'success' : isTainted ? 'tainted' : isCritical ? 'critical' : 'fail'}`}>{data.title}</h2>
        <div className="flex gap-3 justify-center mb-6">
          <span className="bg-white/10 px-3 py-1 rounded font-bold text-[0.9rem]">Sucessos: {totalSuccesses}</span>
          {corruption !== undefined && corruption > 0 && (
            <span className="bg-red-500/20 text-[#ff6b6b] px-3 py-1 rounded font-bold text-[0.9rem]">Corrupção: {corruption}</span>
          )}
        </div>
        <p className="text-[1.1rem] leading-relaxed mb-8 opacity-90">{data.desc}</p>

        {physicalDamage !== undefined && (
          <div className="bg-black/30 p-4 rounded-lg mb-3 w-full border-l-4 border-[#ff6b6b] text-[#ff6b6b]">
            <strong>Dano Sofrido:</strong> {physicalDamage} PV
          </div>
        )}

        {anomaly && (
          <div className="bg-black/30 p-4 rounded-lg mb-3 w-full border-l-4 border-[#d97706] text-[#d97706]">
            <strong>Nova Anomalia:</strong> {anomaly}
          </div>
        )}

        <div className="mt-5">
          <Button
            variant="ghost"
            onClick={onFinish}
            className="border border-white/20"
          >
            {verdict === 'critical_fail' || verdict === 'the_fall' ? 'Perder Personagem' : 'Concluir'}
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
