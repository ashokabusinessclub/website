import { Component, type ReactNode } from "react";
import { Link } from "react-router-dom";

export class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <section role="alert" style={{ padding: "4rem 2rem", minHeight: "50vh" }}>
          <h1>This page is temporarily unavailable</h1>
          <p>Please try again later or explore another page.</p>
          <Link to="/">Return home</Link>
        </section>
      );
    }
    return this.props.children;
  }
}
