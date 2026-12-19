import articles from "@/data/long-stories.json";
import cases from "@/data/cases.json";
import type { Story, LongStory } from "../../archive";
import { essays } from "../../featured";
import { demo } from "../../auth";

function articleFor(row: Story) {
  const featured = essays.find((e) => e.id === row.id);
  if (featured)
    return { body: featured.body, after: featured.after, refs: featured.refs };
  const article = (
    articles as Record<string, LongStory & Pick<Story, "age" | "name" | "year">>
  )[row.id];
  if (
    article?.name === row.name &&
    article.age === row.age &&
    article.year === String(row.year)
  ) {
    const { body, after, refs } = article;
    return { body, after, refs };
  }
}
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

function publishedStory(row: Story): Story {
  const { id, age, year, name, job, story, source, url, type } = row;
  const item = { id, age, year, name, job, story, source, url, type };
  return item;
}

export async function GET(request: Request) {
  // The published catalogue is public. Saved lines stay in the browser.
  const params = new URL(request.url).searchParams;
  const id = params.get("id"),
    age = params.get("age");
  const all = params.get("collection") === "all" && !id && !age;
  if (
    !all &&
    (id !== null
      ? !/^age-[23]\d-[0-9]{2}$/.test(id)
      : !/^[23]\d$/.test(age ?? ""))
  )
    return reply([], 400);

  const base = !demo && process.env.LIFE_ARCHIVE_SUPABASE_URL;
  const key = !demo && process.env.LIFE_ARCHIVE_PUBLISHABLE_KEY;
  let rows: Story[] = [];
  if (base && key) {
    const url = new URL("/rest/v1/stories", base);
    url.searchParams.set(
      "select",
      all
        ? "id,age,year,name"
        : "id,age,year,name,job,story,source,url,type,flow_stage,summary,after_story,after_url",
    );
    url.searchParams.set("is_published", "eq.true");
    if (!all) url.searchParams.set(id ? "id" : "age", "eq." + (id || age));
    url.searchParams.set("order", "flow_stage.asc.nullslast,id.asc");
    if (id) url.searchParams.set("limit", "1");
    try {
      const result = await fetch(url, {
        headers: { apikey: key },
        cache: "no-store",
        signal: AbortSignal.timeout(6500),
      });
      if (!result.ok) return reply([], 503);
      rows = await result.json();
    } catch {
      return reply([], 503);
    }
  } else if (!demo && !base && !key) {
    rows = (cases as Story[])
      .filter((s) => all || (id ? s.id === id : s.age === Number(age)))
      .map(publishedStory);
  }
  if (!base && !key && !rows.length) {
    rows = essays
      .filter((s) => all || (id ? s.id === id : s.age === Number(age)))
      .map((e) => ({
        id: e.id,
        name: e.name,
        age: e.age,
        year: e.year,
        job: "",
        story: e.body[0],
        type: "이야기",
        source: e.refs[0][0],
        url: e.refs[0][1],
      }));
  }
  if (all)
    return reply(
      rows.map(({ id, age, name, year }) => ({ id, age, name, year })),
    );
  return reply(
    rows.map((s) => ({
      ...s,
      article: id ? articleFor(s) : undefined,
      url: /^https:\/\//.test(s.url) ? s.url : "",
      after_url: /^https:\/\//.test(s.after_url ?? "")
        ? s.after_url
        : undefined,
    })),
  );
}
