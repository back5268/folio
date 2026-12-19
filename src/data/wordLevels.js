// Editorial level for each sense in the original ten decks. Keep separate from
// the theme of a deck and the level at which a word is used again in a Unit.
const estimates = {
  A1: 'meeting manager ticket station airport passport price size store menu table room breakfast computer driver address box message email call morning evening weekend apartment kitchen garden market weather umbrella clean cook busy',
  A2: 'report available department document project colleague assistant customer employee interview engineer receptionist journey luggage passenger arrive book platform flight gate seat traffic cancel discount receipt cashier exchange shelf item sale cart cash product guest meal dish chef serve towel service special fresh dessert stay save screen keyboard printer password website package truck order weight deliver reply invite explain appointment routine neighbor groceries laundry exercise borrow return nearby',
  B1: 'approve deadline schedule proposal confirm budget request contract file branch supply apply hire position salary training experience staff director departure destination delay fare route refund purchase brand quality reservation bill lobby include tip account balance deposit loan interest rate fee payment tax profit expense transfer credit debt currency software network access device battery cable update download install connect repair data system technical delivery label load ship track supplier container urgent conference presentation speaker contact attend discuss suggest notice postpone remind attach',
  B2: 'approval policy submit reliable candidate supervisor qualified stock warranty affordable withdraw invoice revenue statement shipment warehouse inventory fragile agenda feedback',
}
export const wordLevels = Object.fromEntries(
  Object.entries(estimates).flatMap(([l, words]) => words.split(' ').map((w) => [w, l])),
)
