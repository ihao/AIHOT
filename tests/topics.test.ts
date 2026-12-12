// Topic pages: which articles a topic takes, and their counts.
// Written before the code, from the ways it can go wrong:
// - a company topic takes an article about another company that only mentions it (several subjects,
//   its name nowhere in the title), or drops one about it whose title names it in English, in another
//   case, next to Chinese text, or only by a product (it is the article's only subject);
// - a Latin name matches inside another word ("Metadata" is not Meta); a headline naming a company
//   that is not a subject of the article gets in;
// - a technical-direction topic stops taking its tags;
// - withdrawn or not yet released articles appear in a list or a count;
// - an article or story page names a topic its reports do not belong to;
// - an article page cannot tell which of its tags are a topic's own, so they link to filtered lists;
// - a topic without content has no page, or an unknown slug or a page past the end has one.
import { fact, mediaSource as MEDIA, officialSource as OFFICIAL, report, story, topicTag as T } from "./topic-fixtures.ts";
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { ENGLISH } from "@aihot/contracts/english";
import { beijingDate, beijingMidnight } from "@aihot/contracts/time";
import type { TopicPageRow } from "@aihot/contracts/site";
import { closeDb, sql } from "@aihot/backend/db";
import { stopBoss } from "@aihot/backend/jobs/queue";
import { installModules } from "@aihot/backend/modules";
import { leadRowOf } from "@aihot/backend/publication/timeline";
import { TOPICS, loadTopicPage, listTopicSummaries, topicsOfStory } from "@aihot/backend/publication/topics";
import { buildApp } from "../apps/api/src/app.ts";

const app = await buildApp();

before(async () => {
  await sql`INSERT INTO sources (id, name, kind, tier, participation_mode, next_fetch_at) VALUES
    (${OFFICIAL}, 'Official', 'rss', 'T1', 'editorial', '2100-01-01'),
    (${MEDIA}, 'Media', 'rss', 'T2', 'editorial', '2100-01-01')`;
});
after(async () => {
  await app.close();
  await stopBoss();
  await closeDb();
});

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000);
const ids = (items: Array<{ id: string }>) => items.map((i) => i.id);
const page = async (slug: string, p = 1) => {
  const data = await loadTopicPage(slug, p, new Date());
  assert.ok(data, `${slug} page ${p}`);
  return data;
};
/** Every article of a topic, over all its pages. */
async function members(slug: string): Promise<string[]> {
  const first = await page(slug);
  const out = ids(first.items);
  for (let p = 2; p <= first.pageCount; p++) out.push(...ids((await page(slug, p)).items));
  return out;
}

test("a company topic takes the articles about it, not the ones that only mention it", async () => {
  const about = await report({ at: hoursAgo(30), title: `客户端推出插件 ${T}`, subjects: ["ethereum"] });
  const product = await report({ at: hoursAgo(31), title: `新版执行客户端上线 ${T}`, subjects: ["ethereum"] });
  const english = await report({ at: hoursAgo(32), title: `新公链/基础设施 ${T}`, originalTitle: `Ethereum upgrades its protocol ${T}`, subjects: ["ethereum", "solana"] });
  const subpoena = await report({ at: hoursAgo(33), title: `加州检察长向 Solana 发出传票 ${T}`, subjects: ["solana", "ethereum", "bitcoin"] });
  const lowerCase = await report({ at: hoursAgo(34), title: `solana 公布新的安全框架 ${T}`, subjects: ["solana", "ethereum"] });
  const pact = await report({ at: hoursAgo(35), title: `二十余家科技公司签署安全协议 ${T}`, subjects: ["solana", "ethereum", "chainlink"] });
  const metadata = await report({ at: hoursAgo(36), title: `Bitcoindata 标准发布，Solana 参与 ${T}`, subjects: ["bitcoin", "solana"] });
  const adjacent = await report({ at: hoursAgo(37), title: `发布Bitcoin的新协议 ${T}`, subjects: ["bitcoin", "solana"] });
  const headline = await report({ at: hoursAgo(38), title: `Ethereum 被一篇盘点提到 ${T}`, subjects: ["chainlink"] });
  const agent = await report({ at: hoursAgo(39), title: `交易协议发布 ${T}`, tags: ["DeFi"] });

  const ethereum = await members("ethereum");
  for (const id of [about, product, english]) assert.ok(ethereum.includes(id), "about Ethereum");
  for (const id of [subpoena, lowerCase, pact, headline]) assert.ok(!ethereum.includes(id), "only mentions Ethereum");
  const solana = await members("solana");
  for (const id of [subpoena, lowerCase, metadata]) assert.ok(solana.includes(id), "about Solana");
  for (const id of [english, pact]) assert.ok(!solana.includes(id), "only mentions Solana");
  const bitcoin = await members("bitcoin");
  assert.ok(bitcoin.includes(adjacent), "Bitcoin next to Chinese text");
  assert.ok(!bitcoin.includes(metadata), "Bitcoindata is not Bitcoin");
  assert.ok((await members("defi")).includes(agent), "a technical direction takes its tag");

  // The article page names the topics it belongs to.
  const topicsOf = async (id: string) => {
    const res = await app.inject({ method: "GET", url: `/api/site/items/${id}` });
    return (JSON.parse(res.body) as { topics: Array<{ slug: string }> }).topics.map((t) => t.slug);
  };
  assert.deepEqual(await topicsOf(about), ["ethereum", "research"]);
  assert.deepEqual(await topicsOf(subpoena), ["solana", "research"]);
  assert.deepEqual(await topicsOf(pact), ["research"]);
  assert.deepEqual(await topicsOf(agent), ["defi", "research"]);
});

test("the site company topic aliases find subject-tagged reports without matching the title", async () => {
  const id = await report({at: hoursAgo(2), title: `网络新增功能 ${T}`, subjects: ['ethereum'], selected: false});
  for (const query of ['Ethereum', 'ethereum']) {
    const res = await app.inject({method: 'GET', url: `/api/site/pool?q=${encodeURIComponent(query)}`});
    assert.equal(res.statusCode, 200);
    assert.ok(ids(JSON.parse(res.body).items).includes(id), 'full company names must still find subject-tagged reports');
  }
});

test("a story page names the topics of its reports", async () => {
  const launch = await story(`交易协议 V2 发布 ${T}`);
  await report({ source: OFFICIAL, at: hoursAgo(26), title: `交易协议 V2 发布 ${T}`, tags: ["DeFi"], fact: await fact(launch.id, "发布 V2") });
  assert.deepEqual(await topicsOfStory(launch.id), [{ slug: "defi", name: "DeFi" }, { slug: "research", name: "研究与数据" }]);
});

test("an article page maps only its configured tags to topic pages", async () => {
  const id = await report({ at: hoursAgo(3), title: `Ethereum 生态协议 ${T}`, subjects: ["ethereum", "solana"], tags: ["DeFi", "Ethereum", "Solana", "框架"] });
  const res = await app.inject("/api/site/items/" + id);
  const body = res.json();
  assert.deepEqual(body.tags, ["研究/数据", "DeFi", "Ethereum", "Solana", "框架"]);
  assert.deepEqual(body.tagTopics, { "研究/数据": "research", DeFi: "defi", Ethereum: "ethereum", Solana: "solana" });
  assert.deepEqual(body.topics.map((t: { slug: string }) => t.slug), ["ethereum", "defi", "research"]);
});

test("withdrawn articles stay out of lists and counts", async () => {
  const kept = await report({ at: hoursAgo(5), title: `Kimi 发布新模型 ${T}`, tags: ["预测市场"] });
  const withdrawn = await report({ at: hoursAgo(4), title: `Kimi 撤回的消息 ${T}`, tags: ["预测市场"] });
  await sql`UPDATE publications SET visibility = 'withdrawn' WHERE article_id = ${withdrawn}`;

  const data = await page("prediction-markets");
  assert.deepEqual(ids(data.items), [kept]);
  assert.equal(data.topic.total, 1);
  const summary = (await listTopicSummaries()).topics.find((t) => t.slug === "prediction-markets")!;
  assert.equal(summary.latest?.title, `Kimi 发布新模型 ${T}`, "the index shows the newest public article");
});

// A page past the end once had content: as a topic's pages shrink, its address leads to the last page, for
// now only (307), since the page comes back as the topic grows; a permanent redirect would outlive it.
test("every topic has a page; unknown topics have none, and a page past the end leads to the last one", async () => {
  const empty = await page("regulation");
  assert.equal(empty.topic.indexable, false, "a topic without content is not indexed");
  assert.deepEqual(empty.items, []);
  assert.equal(await loadTopicPage("not-a-topic", 1, new Date()), null);
  assert.equal(await loadTopicPage("regulation", 2, new Date()), null);
  for (const base of ["/api/site", ...(ENGLISH ? ["/api/site/en"] : [])]) {
    const past = await app.inject({ method: "GET", url: `${base}/topics/regulation?page=2` });
    assert.equal(past.statusCode, 307, "for now, not for good");
    assert.equal(past.headers.location, `${base}/topics/regulation?page=1`);
    assert.deepEqual(JSON.parse(past.body), { mergedInto: "1" });
    assert.equal((await app.inject({ method: "GET", url: `${base}/topics/not-a-topic?page=2` })).statusCode, 404);
  }
  const index = await app.inject({ method: "GET", url: "/api/site/topics" });
  const body = JSON.parse(index.body) as { groups: Array<{ key: string }>; topics: Array<{ slug: string }> };
  assert.deepEqual(body.groups.map((g) => g.key), ["company", "field", "genre"]);
  assert.deepEqual(body.topics.map((t) => t.slug).sort(), TOPICS.map((t) => t.slug).sort(), "the index lists every topic");
});

// Failure cases: an event's facts of one day each taking a row on a topic page; its lead or counts other than
// home's when the topic keeps the whole row; a fact outside the topic listed under the topic's, or leading
// its row; the owner's own article folded away; totals and pages still counting reports rather than rows.
test("a topic page shows an event's day as one row, led and counted as home leads and counts it", async () => {
  const own = `${OFFICIAL}-own`;
  await sql`INSERT INTO sources (id, name, kind, tier, participation_mode, next_fetch_at) VALUES (${own}, 'Own', 'rss', 'T2', 'editorial', '2100-01-01')`;
  installModules([{ name: "test-presentation", independentSelectedSources: [own] }]);
  try {
    // 10:00 Beijing three days ago and the hours after it: one Beijing day.
    const base = beijingMidnight(beijingDate(new Date(Date.now() - 3 * 86_400_000))).getTime() + 10 * 3600_000;
    const at = (h: number) => new Date(base + h * 3600_000);
    const zhipu = (title: string) => ({ title: `${title} ${T}`, tags: ["安全事件"] });
    // An event the topic keeps whole: the launch (two sources), its listing, and the owner's article on the launch.
    const whole = await story(`GLM ${T}`);
    const launch = await fact(whole.id, "launch"), listing = await fact(whole.id, "listing");
    const released = await report({ ...zhipu("智谱发布 GLM-6"), source: OFFICIAL, at: at(0), fact: launch });
    const covered = await report({ ...zhipu("智谱 GLM-6 上线"), at: at(1), fact: launch });
    const listed = await report({ ...zhipu("智谱 GLM-6 上架第三方平台"), at: at(2), fact: listing });
    const reviewed = await report({ ...zhipu("实测智谱 GLM-6"), source: own, at: at(3), fact: launch });
    // An event the topic keeps part of: home leads that day with a fact outside the topic.
    const partial = await story(`Gemini ${T}`);
    const big = await fact(partial.id, "google"), small = await fact(partial.id, "security");
    const google = await report({ title: `Google 发布 Gemini 新版 ${T}`, subjects: ["google"], source: OFFICIAL, at: at(4), fact: big });
    await report({ title: `Gemini 新版上线 ${T}`, subjects: ["google"], at: at(5), fact: big });
    const joined = await report({ ...zhipu("智谱接入 Gemini 新版"), at: at(6), fact: small });
    // Reports of other days, one row each: 21 seats in 20 rows, one page as rows (two as seats were).
    for (let i = 1; i <= 17; i++) await report({ ...zhipu(`智谱动态 ${i}`), at: at(-24 * i) });

    const first = await page("security");
    const rows = new Map<string, TopicPageRow>();
    for (let p = 1; p <= first.pageCount; p++) {
      const data = p === 1 ? first : await page("security", p);
      data.items.forEach((it, i) => rows.set(it.id, data.rows![i]!));
    }
    const now = new Date();
    const home = (await leadRowOf(released, launch, now))!;
    assert.deepEqual(rows.get(released)?.developments?.map((d) => d.id), [listed], "the listing under the launch");
    assert.deepEqual(rows.get(released)?.group, home.group, "home's counts and members");
    assert.deepEqual(rows.get(released)?.developments, home.developments);
    assert.ok(!rows.has(listed) && !rows.has(covered), "neither a development nor a report its fact's seat does not hold takes a row");
    assert.ok(rows.has(reviewed) && !rows.get(reviewed)?.developments, "the owner's own article keeps a row of its own");
    assert.ok(!rows.has(google), "a fact outside the topic takes no row");
    assert.equal(rows.get(joined)?.developments, undefined, "nor sits under the topic's fact");
    assert.ok(Date.parse(rows.get(joined)!.anchorAt) >= at(6).getTime(), "placed by the topic's fact, not the earlier one outside it");
    assert.deepEqual((await leadRowOf(google, big, now))?.developments?.map((d) => d.id), [joined], "home leads that day with the other fact");
    assert.equal(rows.size, 20);
    assert.equal(first.topic.total, 20, "the total counts rows");
    assert.equal(first.pageCount, 1, "pages count rows");
    assert.equal(await loadTopicPage("security", 2, new Date()), null);
  } finally { installModules([]); }
});
