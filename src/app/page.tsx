import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/lib/constants";
import { CaseShelf } from "@/components/case-shelf";
import "./home.css";

const handoff = "/projects/yachttransport-ai";
const clients = [
  {
    href: handoff,
    name: "yachttransport.ai",
    stage: "Handed off",
    detail: "Automated checks, database migrations and documented workflows.",
  },
  {
    href: "/projects/ai-voice-receptionist",
    name: "AI Voice Receptionist",
    stage: "Deployed",
    detail: "Inbound call handling, lead qualification and appointment routing.",
  },
];

function Actions() {
  return (
    <div className="actions">
      <Link className="button primary" href="/resume" prefetch={false}>
        Resume <ArrowUpRight size={19} aria-hidden />
      </Link>
      <a className="text-link" href={siteConfig.linkedin}>
        LinkedIn <ArrowUpRight size={19} aria-hidden />
      </a>
    </div>
  );
}

export default function Home() {
  return (
    <div className="wrap home">
      <section className="intro" aria-labelledby="name">
        <div className="intro-detail">
          <p className="eyebrow">Full-stack / Applied AI</p>
          <h1 id="name">Mali Franzese<span>.</span></h1>
          <p className="intro-copy">I build software from first demo to handoff.</p>
          <p className="client-proof">
            I led the architecture and development of quoting and booking software for Allied Yacht Transport.
          </p>
          <Actions />
        </div>
        <CaseShelf />
      </section>
      <section id="selected-work" aria-labelledby="clients">
        <h2 className="eyebrow" id="clients">Client delivery</h2>
        {clients.map(({ href, name, stage, detail }) => (
          <Link className="delivery" key={href} href={href} prefetch={false}>
            <span className="eyebrow">{stage}</span>
            <h3>{name}</h3>
            <p>{detail}</p>
            <ArrowUpRight aria-hidden />
          </Link>
        ))}
      </section>
      <section className="request" aria-labelledby="blocked">
        <h2 className="eyebrow" id="blocked">A blocked request</h2>
        <div>
          <span className="eyebrow">Pre-release</span>
          <h3><Link href="/projects/token-holder">Token Holder <ArrowUpRight aria-hidden /></Link></h3>
          <p>In tests, a request outside an agent’s grant returned nothing.</p>
        </div>
        <div>
          <h3 className="eyebrow">Limit</h3>
          <p>
            Token Holder detects edits to logged records. Someone who controls the whole
            system could rewrite the log. Detecting that would require a separate record.
            Older entries are flagged as predating the linked log.
          </p>
        </div>
      </section>
      <section className="more-work">
        <h2 className="eyebrow">More work</h2>
        <p>Other case studies, City Muncher and the project archive.</p>
        <Link href="/projects" className="text-link">All work <ArrowUpRight size={18} aria-hidden /></Link>
      </section>
      <section className="home-about">
        <h2 className="eyebrow">About and contact</h2>
        <p>I’m the Founder-Engineer at The MASS Lab, based in Central Texas.</p>
        <Actions />
      </section>
    </div>
  );
}
