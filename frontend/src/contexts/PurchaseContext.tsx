import React, { createContext, useContext, useState } from 'react';
import { Sessao, AssentoEscolhido, LancheCombo } from '../types';

interface CompraState {
  sessao: Sessao | null;
  assentos: AssentoEscolhido[];
  lanches: { combo: LancheCombo; qtd: number }[];
}

interface PurchaseContextData extends CompraState {
  iniciar: (sessao: Sessao) => void;
  setAssentos: (assentos: AssentoEscolhido[]) => void;
  setLanches: (lanches: { combo: LancheCombo; qtd: number }[]) => void;
  totalAssentos: () => number;
  totalLanches: () => number;
  total: () => number;
  limpar: () => void;
}

const PurchaseContext = createContext<PurchaseContextData>({} as PurchaseContextData);

export function PurchaseProvider({ children }: { children: React.ReactNode }) {
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [assentos, setAssentos] = useState<AssentoEscolhido[]>([]);
  const [lanches, setLanches] = useState<{ combo: LancheCombo; qtd: number }[]>([]);

  function iniciar(s: Sessao) {
    setSessao(s);
    setAssentos([]);
    setLanches([]);
  }

  function limpar() {
    setSessao(null);
    setAssentos([]);
    setLanches([]);
  }

  const totalAssentos = () => assentos.reduce((s, a) => s + a.valor, 0);
  const totalLanches = () =>
    lanches.reduce((s, l) => s + l.combo.valorUnitario * l.qtd, 0);
  const total = () => totalAssentos() + totalLanches();

  return (
    <PurchaseContext.Provider
      value={{
        sessao,
        assentos,
        lanches,
        iniciar,
        setAssentos,
        setLanches,
        totalAssentos,
        totalLanches,
        total,
        limpar,
      }}
    >
      {children}
    </PurchaseContext.Provider>
  );
}

export function usePurchase() {
  return useContext(PurchaseContext);
}
