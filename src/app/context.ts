import { createContext } from "preact";
import { useContext } from "preact/hooks";

import type { Catalog } from "../data/content.js";

export const CatalogCtx = createContext<Catalog | null>(null);

export function useCatalog(): Catalog {
  const c = useContext(CatalogCtx);
  if (!c) throw new Error("Catalogue non chargé");
  return c;
}
