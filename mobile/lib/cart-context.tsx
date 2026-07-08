import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from "react";

export type CartItem = {
  serviceId: string;
  naziv: string;
  varijacija: string | null;
  trajanjeMin: number;
  cijena: number;
  zahtijevaKonzultaciju: boolean;
};

type CartContextValue = {
  items: CartItem[];
  staffId: string | null;
  datum: string | null;
  vrijemeOd: string | null;
  napomena: string;
  ukupnoTrajanjeMin: number;
  ukupnaCijena: number;
  addItem: (item: CartItem) => void;
  removeItem: (index: number) => void;
  setStaffId: (staffId: string | null) => void;
  setTermin: (datum: string, vrijemeOd: string) => void;
  setNapomena: (napomena: string) => void;
  resetCart: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [staffId, setStaffId] = useState<string | null>(null);
  const [datum, setDatum] = useState<string | null>(null);
  const [vrijemeOd, setVrijemeOd] = useState<string | null>(null);
  const [napomena, setNapomena] = useState("");

  const addItem = useCallback((item: CartItem) => {
    setItems((prev) => [...prev, item]);
  }, []);

  const removeItem = useCallback((index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const setTermin = useCallback((noviDatum: string, novoVrijeme: string) => {
    setDatum(noviDatum);
    setVrijemeOd(novoVrijeme);
  }, []);

  const resetCart = useCallback(() => {
    setItems([]);
    setStaffId(null);
    setDatum(null);
    setVrijemeOd(null);
    setNapomena("");
  }, []);

  const ukupnoTrajanjeMin = useMemo(() => items.reduce((zbroj, i) => zbroj + i.trajanjeMin, 0), [items]);
  const ukupnaCijena = useMemo(() => items.reduce((zbroj, i) => zbroj + i.cijena, 0), [items]);

  const value: CartContextValue = {
    items,
    staffId,
    datum,
    vrijemeOd,
    napomena,
    ukupnoTrajanjeMin,
    ukupnaCijena,
    addItem,
    removeItem,
    setStaffId,
    setTermin,
    setNapomena,
    resetCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart mora biti korišten unutar CartProvider-a.");
  return ctx;
}
