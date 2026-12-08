export default {
  name: "help-center",
  title: "Help center",
  category: "Blocks",
  description:
    "A support home page: a large live search with a ⌘K shortcut, topic cards, popular articles, an expandable FAQ and ways to reach a person.",
  dependencies: [],
  imports: "HelpCenter, sampleHelpCenter",
  usage: "<HelpCenter data={sampleHelpCenter} />",
  notes:
    "Pass one `HelpCenterData` object. Each article names the `topic` it belongs to, and the counts on the topic cards are derived from `articles`, so they always match the list. Articles flagged `popular` fill the list until someone searches; typing filters every article live by title, summary and topic name (all words must match) and highlights the match, and an empty result offers to clear the search or jump to the contact card. Pressing a topic card filters the list to that topic and composes with the search. ⌘K (Ctrl+K outside macOS) focuses the field from anywhere on the page; set `shortcut={false}` to turn that off, and Escape clears it. FAQ items are accessible disclosures (a button with `aria-expanded` controlling a labelled region) that open with a height transition, and the first starts open. Contact channels show an online, away or offline dot and their response time; the first is drawn as the primary action. Articles and channels with an `href` render as links, otherwise they call `onArticleSelect` or `onContact`. `sampleHelpCenter` is fictional data for Acme Studio's client portal.",
  previewWidth: 1180,
  previewHeight: 1260,
  examples: [
    {
      name: "help-center-demo",
      title: "Acme Studio support",
      description:
        "Press ⌘K and search, pick a topic to narrow the list, or open an answer in the FAQ.",
    },
  ],
  api: [
    [
      "data",
      "HelpCenterData",
      "Title, subtitle, search placeholder and suggestions, topics, articles, FAQ entries and contact channels.",
    ],
    ["onArticleSelect", "(article: HelpArticle) => void", "Called when an article without an `href` is chosen."],
    ["onContact", "(channel: HelpContactChannel) => void", "Called when a contact channel without an `href` is chosen."],
    ["shortcut", "boolean", "Focus the search field on ⌘K / Ctrl+K. Defaults to true."],
  ],
} as const;
