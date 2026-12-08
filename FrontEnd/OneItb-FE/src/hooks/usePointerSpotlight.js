import { useCallback, useEffect, useRef } from 'react';

// enabled y propiedades CSS -> condiciona el seguimiento -> containerRef y spotlightHandlers
export const usePointerSpotlight = ({
  xProperty = '--spotlight-x',
  yProperty = '--spotlight-y',
  enabled = true,
} = {}) => {
  const containerRef = useRef(null);
  const animationFrameRef = useRef(null);
  const canTrackRef = useRef(enabled);

  // containerRef -> inicia el foco oculto y suscribe cambios si hay soporte -> canTrackRef y estilos
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    const motionQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    const pointerQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: fine)')
      : null;

    // enabled y media queries -> habilita el seguimiento u oculta el foco -> canTrackRef y estilos
    const updateCapability = () => {
      canTrackRef.current = enabled
        && !motionQuery?.matches
        && (pointerQuery ? pointerQuery.matches : true);

      if (!canTrackRef.current) {
        element.style.setProperty(xProperty, '-9999px');
        element.style.setProperty(yProperty, '-9999px');
      }
    };

    element.style.setProperty(xProperty, '-9999px');
    element.style.setProperty(yProperty, '-9999px');
    updateCapability();
    motionQuery?.addEventListener?.('change', updateCapability);
    pointerQuery?.addEventListener?.('change', updateCapability);

    // Limpieza del efecto -> cancela el frame si hay ID y retira listeners si hay API -> navegador
    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      motionQuery?.removeEventListener?.('change', updateCapability);
      pointerQuery?.removeEventListener?.('change', updateCapability);
    };
  }, [enabled, xProperty, yProperty]);

  // event -> si puede seguir el puntero, cancela el frame previo y agenda otro -> requestAnimationFrame
  const onPointerMove = useCallback((event) => {
    if (!canTrackRef.current) return;
    const clientX = event.clientX;
    const clientY = event.clientY;

    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    // clientX y clientY -> calcula la posición relativa si existe el nodo -> xProperty e yProperty
    animationFrameRef.current = requestAnimationFrame(() => {
      const element = containerRef.current;
      if (!element) return;
      const bounds = element.getBoundingClientRect();
      element.style.setProperty(xProperty, `${clientX - bounds.left}px`);
      element.style.setProperty(yProperty, `${clientY - bounds.top}px`);
      animationFrameRef.current = null;
    });
  }, [xProperty, yProperty]);

  // Salida del puntero -> cancela el frame si hay ID y oculta el foco si hay nodo -> estilos
  const onPointerLeave = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    const element = containerRef.current;
    element?.style.setProperty(xProperty, '-9999px');
    element?.style.setProperty(yProperty, '-9999px');
  }, [xProperty, yProperty]);

  return {
    containerRef,
    spotlightHandlers: { onPointerMove, onPointerLeave },
  };
};
