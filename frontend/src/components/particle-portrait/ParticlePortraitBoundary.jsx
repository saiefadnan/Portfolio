import { Component } from 'react';

class ParticlePortraitBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('Particle portrait failed to initialize:', error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default ParticlePortraitBoundary;
