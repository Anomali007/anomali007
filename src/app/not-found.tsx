import Link from "next/link";
import { ArrowLeft } from "lucide-react";
export default function NotFound() {
  return (
    <div className="wrap reading-page">
      <header className="page-heading">
        <p className="eyebrow">404</p>
        <h1>Page not found.</h1>
        <p className="lede">
          The page may have moved. The project archive is a good place to start.
        </p>
      </header>
      <Link href="/projects" className="text-link">
        <ArrowLeft size={16} /> Browse the work
      </Link>
    </div>
  );
}
