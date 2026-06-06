import { createContext, useContext, useState } from "react";

/*
  DocumentContext stores the currently active document (the one the user
  uploaded) so every page — Chat, Summary, Notes, Quiz — can use the same
  doc_id without prop-drilling.
*/
const DocumentContext = createContext(null);

export function DocumentProvider({ children }) {
  const [doc, setDoc] = useState(null); // { doc_id, filename, num_pages, num_chunks }
  return (
    <DocumentContext.Provider value={{ doc, setDoc }}>
      {children}
    </DocumentContext.Provider>
  );
}

export function useDocument() {
  const ctx = useContext(DocumentContext);
  if (!ctx) throw new Error("useDocument must be used inside DocumentProvider");
  return ctx;
}
