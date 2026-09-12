import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { AnomaliMark } from "@/components/anomali-mark";

export default function NotFound() {
  return (
    <div className="signal-lost">
      <div className="wrap signal-wrap">
        <div className="signal-panel">
          <div className="plate-bar">
            <span>Signal lost / 404</span>
            <span className="plate-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className="signal-body">
            <AnomaliMark className="signal-mark" />
            <h1>Out of range.</h1>
            <p>
              This page does not exist, or it has moved. The work and the
              resume are still where you left them.
            </p>
            <div className="signal-actions">
              <Link href="/" className="brass-button">
                <ArrowLeft size={16} aria-hidden /> Return home
              </Link>
              <Link href="/projects" className="brass-button quiet">
                Browse the work <ArrowUpRight size={16} aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
