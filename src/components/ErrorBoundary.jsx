import { Component } from 'react';
import Button from '@mui/material/Button';
import { Empty } from './ui.jsx';

// Keeps one broken page from blanking the whole app and shows what went wrong
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error(error, info.componentStack); }
  componentDidUpdate(prev) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <Empty title="Something went wrong on this page" text={String(this.state.error.message || this.state.error)}>
        <Button variant="contained" onClick={() => this.setState({ error: null })}>Try again</Button>
      </Empty>
    );
  }
}
