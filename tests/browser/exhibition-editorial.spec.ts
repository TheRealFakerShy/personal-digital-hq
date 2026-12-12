import { test, expect } from "./fixtures";
import { artworks } from "../../lib/art-notebook";
import { artCrop, artStudies, studyLabel } from "../../lib/art-studies";
import { lifeNotes, noteNext } from "../../lib/life-notes";
import { filterJournal, journalTopic, sortJournal } from "../../lib/journal-filter";
import { readingItem } from "../../lib/reading-catalogue";
import { discussionPath } from "../../lib/community";

test("@logic detail crops stay within each original and retain bilingual study identities", () => {
  for (const art of artworks) {
    expect(artStudies[art.id].points).toHaveLength(3);
    for (let index = 0; index < 3; index++) {
      const [x,y,width,height] = artCrop(art.id,index).split(" ").map(Number);
      expect(x).toBeGreaterThanOrEqual(0); expect(y).toBeGreaterThanOrEqual(0);
      expect(x+width).toBeLessThanOrEqual(art.width+.01); expect(y+height).toBeLessThanOrEqual(art.height+.01);
      const point = artStudies[art.id].points[index];
      expect(point.x*art.width/100).toBeGreaterThanOrEqual(x); expect(point.x*art.width/100).toBeLessThanOrEqual(x+width);
      expect(point.y*art.height/100).toBeGreaterThanOrEqual(y); expect(point.y*art.height/100).toBeLessThanOrEqual(y+height);
      for (const locale of ["en","zh"] as const) expect(studyLabel(art.id,locale,index)).toContain(point[locale].title);
    }
    expect(artCrop(art.id,999)).toBe(artCrop(art.id,0));
  }
  expect(artCrop("manaward-scene",0)).toBe("204 369 432 324");
});

test("@logic the new reflection joins search, reading records, shared discussion and onward reading", () => {
  const note = lifeNotes.find(item => item.slug === "giving-an-idea-a-shape")!;
  expect(journalTopic(note)).toBe("design"); expect(noteNext(note)).toBe("/gaming/art-notebook");
  expect(readingItem(`note-${note.slug}`)?.path).toBe(note.href);
  expect(discussionPath(`/zh${note.href}`)).toBe(note.href);
  expect(filterJournal(lifeNotes,"design","魔罩")).toContain(note);
  expect(filterJournal(lifeNotes,"all","lecturer")).toContain(note);
});

test("Artwork close reading selects a crop and resets when the artwork changes", async ({ page }) => {
  await page.goto("/zh/gaming/art-notebook");
  await page.getByRole("link",{name:"放大查看：月下的鲶鱼法师",exact:true}).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button",{name:"画面细读",exact:true}).click();
  const choices = dialog.getByRole("group",{name:"选择画面细节"});
  await choices.getByRole("button").nth(2).click();
  await expect(dialog.locator(".art-lens-counter")).toContainText("沿着小伙伴绕一圈");
  await expect(dialog.locator(".art-lens-crop")).toHaveAttribute("viewBox",artCrop("moonlit-catfish",2));
  await expect(dialog.locator(".art-lens-map button").nth(2)).toHaveAttribute("aria-pressed","true");
  await dialog.getByRole("button",{name:"下一张 →",exact:true}).click();
  await expect(dialog.locator(".art-viewer-stage")).toBeVisible();
  await dialog.getByRole("button",{name:"画面细读",exact:true}).click();
  await expect(dialog.locator(".art-lens-counter")).toContainText("把魔罩表现出来");
  await page.keyboard.press("Escape"); await expect(dialog).not.toBeVisible();
  await expect(page.getByRole("link",{name:"放大查看：月下的鲶鱼法师",exact:true})).toBeFocused();
});

test("Journal lead follows the visible sort and filtering result", async ({ page }) => {
  await page.goto("/zh/life"); const journal=page.locator(".journal-browser");
  await expect(journal.locator(".journal-card--lead")).toHaveAttribute("href","/zh"+sortJournal(lifeNotes,"newest")[0].href);
  await journal.getByRole("searchbox").fill("魔罩");
  await expect(journal.locator(".journal-card:not([hidden])")).toHaveCount(1);
  await expect(journal.locator(".journal-card--lead")).toBeVisible();
  await journal.getByRole("button",{name:"重置筛选",exact:true}).click();
  await journal.getByLabel("札记日期",{exact:true}).selectOption("oldest");
  await expect(journal.locator(".journal-card--lead")).toHaveAttribute("href",`/zh${sortJournal(lifeNotes,"oldest")[0].href}`);
});
