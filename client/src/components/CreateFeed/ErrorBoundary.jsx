import React from 'react';
import { Box, Button, Container, Heading, useToast } from '@chakra-ui/react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Form Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Container maxW="5xl" py={8}>
          <Box textAlign="center" p={8}>
            <Heading size="lg" color="red.500">Something went wrong</Heading>
            <Button
              mt={4}
              onClick={() => window.location.reload()}
              colorScheme="blue"
            >
              Reload page
            </Button>
          </Box>
        </Container>
      );
    }

    return this.props.children;
  }
}
