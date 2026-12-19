import { createContext, useContext } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { readCatalog } from '../repositories/catalog'
const Catalog = createContext(null)
export const useCatalog = () => useContext(Catalog)
export function CatalogProvider({ children }) {
  const catalog = useLiveQuery(readCatalog)
  if (!catalog)
    return (
      <p className="p-8" role="status">
        Đang mở thư viện…
      </p>
    )
  return <Catalog.Provider value={catalog}>{children}</Catalog.Provider>
}
