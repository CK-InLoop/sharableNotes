import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Alert, Button, Text, Title, Container, Group } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log the error to an error reporting service
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  public render() {
    const { hasError, error, errorInfo } = this.state;
    const { children, fallback } = this.props;

    if (hasError) {
      // You can render any custom fallback UI
      return fallback || this.renderDefaultErrorUI();
    }

    return children;
  }

  private renderDefaultErrorUI() {
    const { error, errorInfo } = this.state;
    
    return (
      <Container size="sm" py="xl" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '100%' }}>
          <Group justify="center" mb="md">
            <IconAlertCircle size={48} color="red" />
            <Title order={2}>Something went wrong</Title>
          </Group>
          
          <Alert color="red" title="Error Details" mb="md">
            <Text>{error?.message || 'An unknown error occurred'}</Text>
          </Alert>
          
          {errorInfo?.componentStack && (
            <details style={{ marginTop: '1rem', whiteSpace: 'pre-wrap' }}>
              <Text size="sm" fw={500} mb="xs">Component Stack:</Text>
              <pre style={{ 
                backgroundColor: 'rgba(0,0,0,0.05)', 
                padding: '1rem', 
                borderRadius: '0.5rem',
                overflowX: 'auto',
                fontSize: '0.8rem',
                lineHeight: 1.5,
              }}>
                {errorInfo.componentStack}
              </pre>
            </details>
          )}
          
          <Group justify="center" mt="xl">
            <Button 
              variant="outline" 
              onClick={() => window.location.reload()}
            >
              Reload Application
            </Button>
            <Button 
              variant="subtle" 
              onClick={() => {
                if (window.history.length > 1) {
                  window.history.back();
                } else {
                  window.location.href = '/';
                }
              }}
            >
              Go Back
            </Button>
          </Group>
        </div>
      </Container>
    );
  }
}

export default ErrorBoundary;
