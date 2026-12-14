import { Link } from "react-router-dom";

export default function NotFound({ text = "The page you're looking for doesn't exist." }) {
  return (
    <main className="narrow">
      <div className="card empty">
        <h1 className="big-404">404</h1>
        <p className="muted">{text}</p>
        <Link to="/" className="btn btn-primary">Go home</Link>
      </div>
    </main>
  );
}
