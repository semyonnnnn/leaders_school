# MAKE

- make left side of tests header smaller, make into unified component
---
- english message in edit - materials [might be connected to either is it published or not]
- figure out how lower part of users work and it doesn't
- right upload removes error of wrong upload [materials]
- add ability to publish in Create.tsx of Test
- divide message and submessage -> submessage has allowed formats
- display: docx, doc, xlsx, xls, csv
- test metadata
- test design changes
- group view differentiated for root/admin vs regular users
- assign tests/tasks to users or groups
- move/assign person into a group
- role & permission system (`root` -> `admin` -> `sensei` -> `gakusei`) and role-based layout rendering
- team functionality on main page (compact face/name cards)
- current tasks on main page showing assigned tests with priority (merged with schedule)
- connect real materials data to main page
- fixed-on-scroll-up header behavior

---

# FIX

- probably do no allow for same names for materials with same extension [check if they allow now]
- 413 Request Entity Too Large nginx/1.31.8 [downloads -> Гусев С.М..pdf]
- TestButton and related Index scales
- error disappears on new upload
- warnings in console on materials page load
- creating (maybe updating too) with less than 2 symbols no error, but no saving test either. Make it display error
- disable retake button if no retakes allowed
- backend review on tests
- code refactoring for better management
- remove dummy placeholders and invite button from main page
- remove redundant progress bar from main page (or repurpose for active test progress)
- remove standalone schedule block on main page (merge into current tasks)
- minor general layout adjustments after removing dummy blocks
- /tests/create - display materials dropdown next to test name

---

# ORDER

- Root view -> Admin view -> Sensei view -> Gakusei view
- Tests -> Group -> Main -> Materials/UI polishing
