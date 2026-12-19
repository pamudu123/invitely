# Design Studio review and plan

**Recommendation** — Replace Details and the other content tabs with one ordered list of invitation sections. Selecting a section on the invitation or in the list should reveal the same short editor and keep that section in view.

## What needs fixing

Reviewed the web invitation Studio at commit `303c6b5` using local Chromium, a new Pahana wedding, a Save the Date adaptation, a second template and a saved test draft. The table separates observed behavior from risks found in code. Image and print card editors are outside this review.

| Priority | What happens today | Why it matters |
| --- | --- | --- |
| P0 | Saved 17 schedule moments and reopened 16. The editor allows more than the server stores. Code shows a similar cap of 10 auspicious times and 40 characters per meal option. | A successful save can silently discard the host’s work. |
| P0 | Edited a saved name and reloaded immediately. The previous name returned. Autosave waits 1.4 seconds and the page exit fallback covers only new drafts. | The host can lose the latest change. The in-app Back and Done actions already attempt a save. |
| P0 | Switching Wedding → Birthday → Wedding erased a custom second name. Birthday retained the Poruwa ceremony. Selecting the same opening again reset custom cover instructions. | Trying a setting can erase wording or leave event-specific examples in the wrong invitation. |
| P1 | Only four of 11 section types open an editor. Tapping the label for Venue & map, for example, does nothing. Its fields are under Details → Where. | Hosts have to guess which tab owns the words they see. |
| P1 | Added a moment to a Save the Date invitation. Schedule stayed hidden. Turned off Collect RSVPs on a wedding and Sections still showed RSVP as checked. A checked empty gallery had zero height. | Hosts cannot tell whether guests will see what they edit. |
| P1 | At 390 × 844 the Details sheet covered the names while editing them. Our story needed 369 px of width on a 320 px screen. Switching tabs remounts the panel. | Users lose sight of their changes and their place in long forms. |
| P1 | The editor showed example wishes on a new card. The guest route removes them on plans without Signature. The RSVP panel promises a thank-you page without explaining that restriction there. | The preview can overpromise. Some plan notices exist elsewhere. |
| P1 | Opening a different template for the same occasion reused the previous name. Code stores one local draft per occasion. A published card also uses the ordinary autosave UI without a live status warning. | Reusing content can be helpful, but hosts should know when they are continuing an existing invitation or changing a live one. |
| P2 | At 1024 × 768 both Phone and Wide rendered at 576 × 648. At 320 px the schedule time and place inputs clipped text. Repeated reorder and remove buttons lack item names. | Some controls appear ineffective or are hard to identify and use. |

## Proposed editing flow

1. Start on **Cover**. Show a visible “Edit cover” affordance, the selected section name and its matching fields. Mark unchanged examples such as names, venue and story. Keep private drafts easy to save at any stage.
2. Choose **Venue & map** in the list or tap that section on the invitation. Scroll it into view, outline it and open venue fields. Editing the name updates the cover too. Show a link to the shared date and time.
3. Use **Next** to move in invitation order or return to **Sections** at the previous scroll position. No required wizard. Separate editing from hiding, reordering and removing content. Offer Undo after a removal.
4. Open **Guest preview** to remove edit controls and try the opening, map, gallery and sample RSVP safely. Return to the same section. Default to the actual plan and label any optional Signature simulation and sample wishes.

On desktop, show the list, invitation and editor together when space permits. Collapse the list on smaller screens. On phones, keep the selected content above a resizable sheet with a persistent section title and back control. When the keyboard opens, prioritize the focused input and a compact preview of its value. Let the user expand either pane.

### Where each field belongs

| Section or control | What the host edits |
| --- | --- |
| Cover | Names, lines above and below and a cover photo where supported. Link to shared date and venue. Keep the chosen template, cover layout, landscape and 3D scene fixed. |
| Invitation message | Message and hosts line. In After preview, label the same area Thank you and edit only the thank-you note. |
| Countdown | Link to the shared event date, main time and time zone. Explain what the timer counts down to. |
| Auspicious times | Rituals, times, notes and order. |
| Schedule | Moments, times, places, notes and order. Keep independent times unchanged when the main time changes. |
| Venue & map | Venue name, address, map query or link and a way to check directions. |
| Our story | Chapters, dates, text, photos and order. |
| Photo gallery | Add, review and remove photos with progress, capacity and individual errors. |
| Good to know | Dress code, guest notes and contacts. |
| Gift note | Gift wording. |
| RSVP | One control for collecting replies and showing the form, deadline, party size, meal choices, wishes and custom question. |
| Wishes wall | Visibility, plan availability and a link to manage real wishes after saving. Explain how to enable collection. |
| Footer | Hashtag and links back to names and date. |

Keep **Event date & time** available from Cover even with Countdown and Venue hidden. Use one shared value for each event field. Put occasion changes behind a clearly labelled action showing what would change. Keep global colours, lettering, ornament, effects, sound and opening under **Design**. Keep Cover and Footer fixed. List the other sections in the host’s order with an **Add section** action for hidden ones. Explain empty sections with actions such as “Add your first photo”. Hiding preserves content.

## Delivery order and acceptance checks

1. **Protect existing work.** Share limits between the editor and server. Show counts before limits and return field errors for excess data. Preserve in-flight edits, offer retry, and recover pending edits after reload without overwriting a newer version. Preserve custom wording and ask before replacing occasion-specific content. Show whether the host is editing a device draft, private card or live invitation.
   - Verify 16/17 moments, 10/11 auspicious times, long meal options, failed uploads, reload during a save, and switching occasion and opening twice. No accepted entry disappears on reopen.
2. **Build the section editor.** Replace separate desktop and mobile tab state with one active section. Reuse the existing invitation data and split the fields in [panels.tsx](../src/components/studio/panels.tsx) into focused editors. Start with Cover, message and venue, then move the remaining controls. Retire Details, Schedule and RSVP tabs only once every field has a home.
   - Verify every visible row opens the right editor. Test hidden Schedule on Save the Date, empty Gallery, RSVP off and back on, and shared date changes when Countdown is hidden. Preserve existing drafts and section order.
3. **Connect the canvas and mobile sheet.** Use the existing `data-section` wrappers and `scrollerRef` in [InvitationView.tsx](../src/components/invitation/InvitationView.tsx). Limit selection behavior to Studio edit mode. Preserve normal scrolling, keyboard navigation, focus return and review pins. Wrap narrow rows and name actions by item, such as “Move lunch up”.
   - Verify both selection paths, next/previous, reorder, undo and returning from preview. Test 320, 390, 768, 1024 and 1366 px widths, keyboard-only use, and physical iOS and Android keyboards. Show size controls only where they change the preview.
4. **Match guest behavior and review before publishing.** Share visibility rules with the guest route. Highlight sample content, invalid reply dates and hidden or plan-limited features, with direct links to the relevant section. Distinguish saving a private draft from updating a live invitation.
   - Compare Before, On the day and After on standard and Signature cards. Check a wedding, birthday, Save the Date, watercolour and 3D design. Verify guest interactions, review pins and the print-card handoff still work.

### Implementation references

- [Studio shell and save lifecycle](../src/components/studio/Studio.tsx) and [local draft storage](../src/lib/client/drafts.ts)
- [Editor controls](../src/components/studio/controls.tsx), [occasion defaults](../src/lib/invitation/occasions.ts) and [server limits](../src/lib/server/invitations.ts)
- [Invitation rendering](../src/components/invitation/sections.tsx), [RSVP](../src/components/invitation/RsvpForm.tsx) and [guest plan rules](../src/app/i/%5Bslug%5D/page.tsx)
