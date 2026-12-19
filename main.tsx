import { Component } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

class Boundary extends Component<{ children: ReactNode }, { err?: Error }> {
  state: { err?: Error } = {};
  static getDerivedStateFromError(err: Error) { return { err }; }
  render() {
    if (this.state.err) {
      return <div style={{ maxWidth: 560, margin: '15vh auto', padding: 24, background: '#FCE3D2', color: '#23302B', borderRadius: 20, font: '16px/1.5 system-ui' }}>
        <b>TRAVIQ hit an error.</b><br />{this.state.err.message}
      </div>;
    }
    return this.props.children;
  }
}
createRoot(document.getElementById('root')!).render(<Boundary><App /></Boundary>);
