import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/constants";
import { Room, type RoomCase } from "@/components/room/room";
import { projects } from "@/content/projects";
import { DeliveryLever } from "@/components/bench/delivery-lever";
import { AgentGate } from "@/components/bench/agent-gate";
import { CityToy } from "@/components/bench/city-toy";
import "./home.css";
import "./front.css";

const rest = [
  ["Answer the phone, qualify the caller and route the appointment.", "AI Voice Receptionist", "Client work, deployed", "ai-voice-receptionist"],
  ["Export or delete an account and see what happened in every data store.", "KnowMessenger", "Deployed", "knowmessenger"],
  ["Turn staff interviews into a process map that keeps who said what.", "MASS Lab Connect", "Deployed", "mass-lead-connect"],
  ["Run several coding agents and get asked only what needs a person.", "Clawnoly", "Internal tool, daily use", "clawnoly"],
];

const says = (slug: string) => projects.find((p) => p.slug === slug)?.description ?? "";
const models: RoomCase[] = [
  { id: "yacht", name: "yachttransport.ai", line: says("yachttransport-ai"), href: "/projects/yachttransport-ai", cta: "View handoff" },
  { id: "gate", name: "Token Holder", line: says("token-holder"), href: "/projects/token-holder", cta: "View project" },
  { id: "city", name: "City Muncher", line: says("city-muncher"), href: "/projects/city-muncher", cta: "View project" },
];

function Actions() {
  return (
    <div className="actions">
      <Link className="button primary" href="/resume" prefetch={false}>Resume</Link>
      <a className="text-link" href={siteConfig.linkedin}>LinkedIn</a>
    </div>
  );
}

export default function Home() {
  return (
    <div className="front">
      <Room cases={models}>
        <h1 id="name">Mali Franzese</h1>
        <p className="intro-copy">I build software from first demo to handoff.</p>
        <p className="client-proof">
          Full-stack and applied AI engineer. I led the architecture and development of quoting and booking software for Allied Yacht Transport.
        </p>
        <Actions />
        <p className="handoff-link">
          yachttransport.ai <span aria-hidden>/</span>
          <Link className="text-link" href="/projects/yachttransport-ai" prefetch={false}>View handoff</Link>
        </p>
      </Room>

      <section className="wrap me" aria-labelledby="me">
        <div className="me-copy">
          <h2 id="me">I like software you can get your hands on.</h2>
          <p>
            I started in electrical engineering, taught myself Swift, and built small automated farming systems with IoT devices. I still gravitate toward software that touches something physical.
          </p>
          <p>
            Now I run The MASS Lab from Central Texas, building client software and AI tools. Here are three of those projects as things you can work yourself.
          </p>
        </div>
        <Image
          src="/images/mali-franzese.webp"
          alt="Mali Franzese smiling with arms crossed, in a white polo, beside a tall leafy plant."
          width={1200}
          height={1500}
        />
      </section>

      <section className="bench" id="selected-work" aria-label="Three projects you can operate">
        <article className="world night lift-world">
          <div className="bench-copy">
            <h2>Lift the glass on a client delivery</h2>
            <p>Allied Yacht Transport went from a voice AI demo to quoting and booking software its team could run. I was lead architect and primary developer.</p>
            <Link className="text-link" href="/projects/yachttransport-ai" prefetch={false}>See the yachttransport.ai handoff</Link>
          </div>
          <DeliveryLever />
        </article>
        <article className="world night gate-world">
          <div className="bench-copy">
            <h2>Decide what an AI agent can read</h2>
            <p>Flip a switch, then ask as the agent. In Token Holder’s tests, a request outside an agent’s grant returned nothing. The log detects edits, but someone who controls the whole system could rewrite it.</p>
            <Link className="text-link" href="/projects/token-holder" prefetch={false}>Read about Token Holder</Link>
          </div>
          <AgentGate />
        </article>
        <article className="world city-world">
          <div className="bench-copy">
            <h2>Swallow a city</h2>
            <p>Drag the joystick or tap a street. The full game, City Muncher, does this to ten real cities built from open map data.</p>
            <a className="text-link" href="https://citymuncher.com">Play City Muncher</a>
          </div>
          <CityToy />
        </article>
      </section>

      <section className="wrap rest" aria-labelledby="rest">
        <h2 id="rest">What people do with the others</h2>
        <ul>
          {rest.map(([verb, name, stage, slug]) => (
            <li key={slug}>
              <Link href={`/projects/${slug}`} prefetch={false}>
                <span className="rest-verb">{verb}</span>
                <span className="rest-name">{name}</span>
                <span className="rest-stage">{stage}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link className="text-link" href="/projects" prefetch={false}>See all the work</Link>
      </section>

      <section className="talk" aria-labelledby="talk">
        <div className="wrap">
          <h2 id="talk">Ask me how any of it works.</h2>
          <p>Much of the code is private, so the case studies explain what was checked and where the checks stop. I can walk you through the rest.</p>
          <div className="actions">
            <a className="button" href={siteConfig.linkedin}>Connect on LinkedIn</a>
            <Link className="text-link" href="/resume" prefetch={false}>Read my resume</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
