import React from 'react';
import { Crown, Dice6, ShieldCheck, Swords, X } from 'lucide-react';

interface RulesModalProps {
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ onClose }) => {
  const rulesList = [
    {
      icon: <Dice6 className="w-5 h-5 text-amber-400" />,
      title: 'Sortir un pion & Rejouer sur un 6',
      desc: 'Faites un 6 pour sortir un pion de votre base vers la case Départ. Tout 6 vous offre un lancer bonus immédiat (attention : trois 6 d’affilée annulent le tour si la règle est active).',
    },
    {
      icon: <Swords className="w-5 h-5 text-rose-400" />,
      title: 'Manger un pion adverse',
      desc: 'En tombant sur la case d’un pion adverse (hors cases sûres), vous le renvoyez dans sa base et gagnez un tour bonus !',
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
      title: 'Cases Sûres (Étoiles & Départs)',
      desc: 'Les 4 cases Départ colorées et les 4 cases Étoile grises sont inviolables : aucun pion ne peut y être capturé.',
    },
    {
      icon: <Crown className="w-5 h-5 text-sky-400" />,
      title: 'Couloir final & Victoire',
      desc: 'Après un tour complet du plateau, entrez dans votre couloir coloré. Il faut le chiffre exact au dé pour amener un pion au centre. Le premier joueur à rentrer ses 4 pions gagne !',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-slate-900 border-[3px] border-amber-400 shadow-[0_24px_60px_rgba(0,0,0,0.75)] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-blue-900 via-slate-900 to-blue-900 border-b border-amber-400/35">
          <h2 className="font-display font-black text-xl sm:text-2xl text-amber-300">
            Règles officielles du Ludo
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {rulesList.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-800/70 border border-slate-700/80"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                {item.icon}
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white mb-1">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 py-4 bg-slate-950/60 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-checker-blue px-6 py-2.5 rounded-xl border-2 border-amber-400 font-display font-bold text-sm text-white cursor-pointer"
          >
            Compris !
          </button>
        </div>
      </div>
    </div>
  );
};
