import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import {
  InterfaceFailureView,
  createInterfaceErrorId,
  reportInterfaceError,
} from './InterfaceFailureView';

type GlobalErrorBoundaryProps = {
  children: ReactNode;
};

type GlobalErrorBoundaryState = {
  hasError: boolean;
  errorId: string | null;
};

// Subárbol React -> intercepta excepciones de render no capturadas -> muestra vista de falla.
export class GlobalErrorBoundary extends Component<GlobalErrorBoundaryProps, GlobalErrorBoundaryState> {
  public state: GlobalErrorBoundaryState = {
    hasError: false,
    errorId: null,
  };

  // Error en render hijo -> activa estado de falla con UUID -> conmuta a InterfaceFailureView.
  public static getDerivedStateFromError(): GlobalErrorBoundaryState {
    return {
      hasError: true,
      errorId: createInterfaceErrorId(),
    };
  }

  // Excepción capturada y stack -> delega diagnóstico seguro -> registra en consola.
  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    reportInterfaceError(error, this.state.errorId, errorInfo.componentStack);
  }

  // Estado de error del boundary -> decide entre children o fallback -> mantiene UI estable.
  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return <InterfaceFailureView errorId={this.state.errorId} />;
  }
}
