'use client';

import { useEffect } from 'react';

/**
 * Registra os componentes do Material Web (<md-*>) só no navegador: eles são custom elements (Lit) e não
 * existem no servidor. Até o registro, as tags renderizam como elementos simples e depois são "promovidas".
 */
export function MaterialRegistry() {
  useEffect(() => {
    import('@material/web/all.js');
  }, []);
  return null;
}
