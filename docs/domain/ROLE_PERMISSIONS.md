# Role-Based Permissions Matrix

> **Source of Truth:** [REQUIREMENTS.md](./REQUIREMENTS.md) (Section 6)

| Capability / Resource | Customer | Park Staff | Shop Owner | Ent. Center Operator | Primary Park Manager | Super Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **PERM-001:** View park info & date availability | Yes | TBC | TBC | TBC | Yes | TBC |
| **PERM-002:** Create & view own bookings / QR | Yes | No | No | No | No | No |
| **PERM-003:** Scan & validate QR tickets at gate | No | Yes | No | No | Undecided (`UD-006`) | No |
| **PERM-004:** Configure ticket price & daily capacity | No | No | No | No | Yes | Undecided (`UD-006`) |
| **PERM-005:** Manage Park Staff accounts | No | No | No | No | Yes | No |
| **PERM-006:** Approve / reject independent operators | No | No | No | No | Yes | Undecided (`UD-006`) |
| **PERM-007:** Manage/view operator monthly fee status | No | No | Undecided (`UD-004`) | Undecided (`UD-004`) | Undecided (`UD-004`) | No |
| **PERM-008:** Manage own business profile (`UD-005`) | No | No | Approved Only | Approved Only | No | No |
| **PERM-009:** Provision single park & Primary Park Manager | No | No | No | No | No | Yes |
| **PERM-010:** Manage platform-wide system settings | No | No | No | No | No | Yes |

*Note: Capabilities marked `Undecided` (`UD-004`, `UD-006`) are disabled by default in backend authorization until stakeholders confirm them.*
