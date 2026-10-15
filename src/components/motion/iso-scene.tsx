import { IsoStory } from "./iso-story";
import { diagrams } from "@/content/diagrams";

/** Hero visual for a project page: a looping isometric story. */
export function IsoScene({ id }: { id: string }) {
  if (!diagrams[id]) return null;
  return <IsoStory key={id} id={id} />;
}
