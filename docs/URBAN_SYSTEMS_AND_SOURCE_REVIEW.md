# Urban systems and original-work review — 17 October 2026

Baseline: PR #30 merged at `32cceac6587f3d47e472fce543f0f283b0f72f09`; production reported `32cceac6587f` before editing. The main tree matched the local checkpoint. No deployment or merge is performed by this batch.

## Source review and corrections

Four original course artifacts were resolved and read through the owner's connected Drive. Their sharing settings were not changed. Private Drive links, student identifiers, third-party photographs, complete original documents and raw financial estimates are not added to the public export.

1. **Pedestrian Greenway Optimization System**, SYSEN 5400, 17 May 2023. Cover identifies Jinglin “Ronaldo” Li among the three team authors. §§2 and 3 connect stakeholders, needs, architecture decisions, metrics and utility functions. §3.2.3 describes 10,000 generated architectures, duplicate/constraint checks and evaluation. §3.5 reviews Pareto candidates and questions the behaviour of the performance measure. The conclusion explicitly identifies simulated survey data and a need for on-the-ground observations. These are coursework/model statements, not observed urban or health outcomes. Public copy paraphrases the method and its limits without reproducing numeric performance/health claims.
2. **NYC CITI Bike Parking, Bike Availability Optimization and Profit Maximization**, CHEME/SYSEN 6800, 21 November 2022. The report cover is authoritative for the website's course number; the previous fieldbook used 6880 from the CV. The model section combines relocation costs with penalties for unmet rentals/returns, using assumed supply/demand. The implementation and conclusion record incomplete penalty terms and zero relocations. Public fieldbook wording is corrected to model formulation and incomplete implementation; it no longer suggests a successfully solved or deployed operating model. Both original CV editions and their text/images are unchanged.
3. **Cherry Street BID Intro, Web/Social Media Branding and Interaction**, course presentation. The material proposes a future Cherry Street Business Improvement District, a visitor-information entry point, eventual standalone website, mapping, imagery, directions and social-media connections. Public copy now describes the BID as a proposal rather than an established outcome. No live operation, adoption or launch is inferred. This is a text/content review; the deck is not used as a visual template or republished.
4. **Team8_BonAppetit_SYSEN5930_Assignment5_Word**, Part 5: Cost Management Plan, attributed to Jinglin “Ronaldo” Li. The original describes fixed delivery points/nearby collection and possible unmanned-delivery extensions. The owner's chapter questions the match between original budget and scope, explicitly hypothesises an expanded budget, and discusses cost control, earned-value measures and reporting cadence. The new source note explains that judgment without presenting the planning estimates as actual expenditures or results, or attributing other members' sections to the owner.

Original sources support the expanded account; the existing CV remains the source for individual participation where the team document does not specify a task owner. Added connections are retrospective interpretation. No original-work source is claimed for the new browser experiment.

## Added experience

- A bilingual `/work/urban-systems` notebook connects greenway research, bike-sharing coursework and district branding, with explicit source locations, five-chapter navigation, reading preferences, save-for-later, reciprocal language discovery and sitemap entries.
- A local three-station bike-rebalancing experiment adds three authored situations, stepwise transfers, undo/reset, rental/return phase views, a numerical reference table and exhaustive allocation comparison.
- Four project-fieldbook entries gain original-work notes. Citi Bike's course number, objective and implementation status, and Cherry Street's proposal status are corrected in summaries and reflections.
- Three life notes gain a dated 17 October postscript. Walking connects to the greenway work; the tower records the 3A target (three eggs/30 cm), own 21 cm result and the other group's 22 cm/one egg separately; interface observations connect to the Cherry Street proposal. The existing note dates and original paragraphs remain intact.
- All five notes gain short, relevant project/experiment links. The Life index, invitation and sky/walking note links now describe worldwide city search, retaining six familiar starting cities as examples. The Life note-count label is derived from the note collection.
- Directory, quick navigation and the reading catalogue expose the new notebook; existing saved identifiers are retained.

## Experiment contract

This is a newly authored deterministic demonstration, not a reproduction or completion of the 2022 model. All three stations have eight docks and the initial inventory totals twelve bikes. Any pair can exchange a bike, with no distance, transit time, vehicle or equipment constraint. One transfer counts as one bike moved; manual back-and-forth transfers count separately. Undo edits the plan history. Forty moves is a UI practice limit.

All rental demand is processed before return demand. Rentals remove bikes from the modelled stations; incoming returns may originate outside the three-station network. Relocation conserves inventory; the demand cycle need not, because it has an external boundary. Unmet demand is counted per failed rental or return, not per unique person.

The reference enumerates all 61 feasible integer allocations with the same inventory and dock bounds. It first minimises total rental-plus-return gaps, then the minimum direct-transfer count among tied allocations. This is an explicitly defined demonstration objective. Direct-transfer minimum equals total deficits/surpluses between initial and target allocations; it is not a real vehicle-route cost.

Independent expected examples: morning baseline has 5 rental gaps and 2 return gaps, with a zero-gap plan requiring 5 moves; evening has a zero-gap plan requiring 3 moves; the capacity-pressure situation has a minimum of 6 gaps with zero moves. The last situation illustrates that reallocating an unchanged stock of bikes cannot create additional docks.

## Cost and accessibility

No new dependencies, API calls, credentials, accounts, tracking or backend. All arithmetic and interaction run in the browser; the default model/table are statically rendered. Controls use native buttons and selects. Reduced motion removes the new transitions; printing exposes the closed results table and uses white surfaces with black text. Private source documents are used only for review and are not embedded or made public.

## Validation

The production build exported 58 static pages. ESLint, TypeScript, formatting and diff checks passed. All 45 static checks passed, including the new reciprocal routes, source context and default experiment.

Browser validation covered all 291 cases in three final passing shards (99 + 101 + 91), with no skipped or flaky results. Coverage includes all 61 feasible allocations in each of the three situations, inventory and dock bounds, hand-calculated reference outcomes, invalid transfers, undo/reset, phase views, saved discovery, original-work notes, dated postscripts, no-script reading and print. Responsive checks include 390/768/1440 px, enlarged type, both languages and both themes. Existing multi-page layout sweeps now use reduced motion to isolate geometry; normal motion retains dedicated interaction coverage. Directory and collection assertions derive their totals from the actual collections.

A visual review covered 32 combinations of two widths, two languages, two themes and four surfaces. Representative mobile/light and desktop/dark images were inspected. No runtime errors or flagged rendered-text pairs remained in the solid-background contrast spot check; this complements visual review and is not a full accessibility certification. Long-region screenshots can contain the fixed navigation partway down the capture.
