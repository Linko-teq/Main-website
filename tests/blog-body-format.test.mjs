import test from "node:test";
import assert from "node:assert/strict";
import { blogBodyToHtml } from "../lib/blog-body-format.ts";

test("renders Markdown headings, paragraphs, lists and cited links", () => {
  const source = [
    "Opening paragraph.",
    "",
    "## Start with the section, not the curve",
    "",
    "First point.",
    "",
    "## Development evidence",
    "",
    "- [Source PR](https://github.com/Linko-teq/Main-website/pull/209)",
    "- Second item",
    "",
    "Final paragraph.",
  ].join("\n");
  const html = blogBodyToHtml(source);
  assert.match(html, /<p>Opening paragraph\.<\/p>/);
  assert.match(html, /<h2>Start with the section, not the curve<\/h2>/);
  assert.match(html, /<ul><li><a href="https:\/\/github\.com\/Linko-teq\/Main-website\/pull\/209">Source PR<\/a><\/li><li>Second item<\/li><\/ul>/);
  assert.match(html, /<p>Final paragraph\.<\/p>/);
  assert.equal((html.match(/<h2>/g) || []).length, 2);
});

test("preserves authored HTML articles as-is", () => {
  const html = '<p>Already formatted</p><h2>Existing heading</h2><figure><img src="/a.jpg"></figure>';
  assert.equal(blogBodyToHtml(html), html);
});

test("demotes H1 tags inside authored HTML articles to H2 while preserving attributes", () => {
  const html = '<h1 class="intro">Body Heading</h1><p>Paragraph</p><H1>Upper</H1>';
  const rendered = blogBodyToHtml(html);
  assert.equal(rendered, '<h2 class="intro">Body Heading</h2><p>Paragraph</p><h2>Upper</h2>');
  assert.doesNotMatch(rendered, /<h1\b/i);
});

test("escapes Markdown content and rejects unsafe inline links", () => {
  const html = blogBodyToHtml("# Title\n\n<script>alert('x')</script>\n\n[click](javascript:alert) and **safe**");
  assert.match(html, /<h2>Title<\/h2>/);
  assert.doesNotMatch(html, /<script>|href="javascript:/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /<strong>safe<\/strong>/);
});

test("keeps one page H1 and respects ordered lists", () => {
  const html = blogBodyToHtml("# Secondary body title\n\n1. One\n2. Two");
  assert.match(html, /<h2>Secondary body title<\/h2>/);
  assert.match(html, /<ol><li>One<\/li><li>Two<\/li><\/ol>/);
  assert.doesNotMatch(html, /<h1>/);
});
