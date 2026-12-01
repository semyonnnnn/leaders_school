# Roles & Permissions Specification

## Core Rules
- **Universal Test Taking:** Everyone (including `root`, `admin`, and `sensei`) can take tests created by others if they want.
- **Root Immutability:** `root` accounts are hardcoded (seeded/defined in code) and cannot be edited or deleted through the UI.
- **User Privacy:** Viewing user info is limited to publicly available/profile fields (no raw password hashes or private secrets exposed).

---

## 1. `root`
- CRUD on users + admins
<!-- Cannot edit/delete other root accounts via UI -->
- Assign `admin` role
<!-- Exclusive to root -->
- Make groups
- Make tests
- View everything
<!-- Only publicly available user info, not private credentials -->
- Generate temporary passwords
- View submissions for password reset
<!-- Decide whether to implement in-app vs. handle via intercorporate communication; in-app is likely better -->
- Upload users from file
- Take tests made by others
<!-- That's the portion I can think of right now -->

---

## 2. `admin`
- Assign users into groups
- Assign roles (`sensei`, `gakusei`)
<!-- Except for the admin role — only root should be able to assign admin, even in this cozy small setup -->
- Make groups
- Make tests
- View everything
<!-- Publicly available user info -->
- Generate temporary passwords
- View submissions for password reset
- Upload users from file
- Take tests made by others

---

## 3. `sensei`
- Make tests
- Assign tests
<!-- To users / group -->
- View only their group
<!-- Open question: whether sensei should view only their own group or other groups too -->
- Take tests made by others

---

## 4. `gakusei`
- Take assigned/available tests
- Read materials
- View own group and own test results
