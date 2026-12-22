"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";

// Bottom to top, on the 1280 × 1720 canvas the layers were cut from.
const plates = [
  ["handoff", 146],
  ["booking", 327],
  ["sharing", 508],
  ["quoting", 689],
  ["voice", 870],
] as const;
const source = (name: string) => `/images/glass/${name}.webp`;

// Top plate first, with the lever position where each one has separated.
const layers = [
  ["Voice demo", "A working voice AI demo set the direction.", 52],
  ["Quoting", "Pricing data in PostgreSQL calculated the quote.", 60],
  ["Quote sharing", "The team shared the quote in the same workflow.", 68],
  ["Booking", "Bookings and separate dashboards for operations and administration.", 76],
  ["Handoff", "Documented workflows, automated checks and automated migrations.", 84],
] as const;

/** A lever that lifts the glass and separates the delivery into its layers. */
export function DeliveryLever() {
  const [lift, setLift] = useState(0);
  const shown = layers.filter(([, , at]) => lift >= at).length;
  return (
    <div className="panel night lever">
      <div className="lever-model" style={{ "--lift": lift / 100 } as CSSProperties}>
        <Image className="model-base" src={source("base")} alt="A model yacht on five brass plates under a glass hood." width={1280} height={1720} />
        {plates.map(([name, distance], index) => (
          <Image
            key={name}
            className="model-plate"
            src={source(name)}
            alt=""
            width={1280}
            height={1720}
            style={{
              "--distance": `${(-100 * distance) / 1720}%`,
              "--start": 0.35 + (4 - index) * 0.035,
            } as CSSProperties}
          />
        ))}
        <Image className="model-hood" src={source("hood")} alt="" width={1280} height={1720} />
      </div>
      <div className="lever-side">
        <ol className="lever-layers">
          {layers.map(([name, detail, at]) => (
            <li key={name} data-on={lift >= at}>
              <strong>{name}</strong>
              <span>{detail}</span>
            </li>
          ))}
        </ol>
        <label className="lever-control">
          <span>Lift the glass</span>
          <input
            type="range"
            min={0}
            max={100}
            value={lift}
            onChange={(event) => setLift(Number(event.target.value))}
            aria-valuetext={shown ? `${shown} of 5 layers showing` : "Closed"}
          />
        </label>
      </div>
    </div>
  );
}
