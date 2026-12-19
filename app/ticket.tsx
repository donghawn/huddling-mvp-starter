import { Portrait, profile } from "./portrait";
import { essays, portraits, type Story } from "./archive";

import notes from "./notes.json";

type Note = {
  name: string;
  topic: string;
  title: string;
  prompt: string;
};
const stories: Record<string, Note> = {
  ...notes,
  ...Object.fromEntries(essays.map((e) => [e.id, e])),
};
export function noteFor(entry: Entry) {
  const note = stories[entry.id];
  return note?.name === entry.name ? note : undefined;
}
export function StoryCard({
  entry,
  feature = false,
}: {
  entry: Entry;
  feature?: boolean;
}) {
  const note = noteFor(entry);
  return (
    <>
      <Ticket entry={entry} feature={feature} />
      {note && (
        <span className="storyPreview" style={profile(entry.id).style}>
          <span className="caption">{note.topic}</span>
          <span className="teaser">{note.title.replace("\n", " ")}</span>
        </span>
      )}
    </>
  );
}
export type Entry = Pick<Story, "id" | "name" | "year" | "age">;
export function Ticket({
  entry,
  feature = false,
}: {
  entry: Entry;
  feature?: boolean;
}) {
  const { id, name, year } = entry;
  const { field, style } = profile(id);
  const index = essays.findIndex((e) => e.id === id);
  return (
    <span className="ticket" style={style}>
      <span className="rail">
        <span>{field}</span>
        <span>
          {year}년 · 만 {entry.age}세
        </span>
      </span>
      <span className="scene">
        <Portrait id={id} />
      </span>
      <span className="ticketText">
        <span className="who">{name}</span>
        {feature && <em>{portraits[index].name}</em>}
      </span>
    </span>
  );
}
