"""Drills for the adversarial_challenger probe selection rule:
never-probed first, least-recently-probed first inside the lowest
probe-count stratum, over a fictional fixed fixture register."""

import unittest
from dataclasses import dataclass

ELIGIBLE = ("closed", "passed")


@dataclass
class Item:
    item_id: str
    status: str
    closed_cycle: int
    last_probed_cycle: int | None = None
    probe_count: int = 0
    last_probe_type: str = ""
    last_probe_outcome: str = ""


def select(items, count=1):
    def key(item):
        last = item.last_probed_cycle
        return (
            item.probe_count,
            last if last is not None else -1,
            item.closed_cycle,
            item.item_id,
        )

    eligible = [i for i in items if i.status in ELIGIBLE]
    return sorted(eligible, key=key)[:count]


def apply_probe(item, cycle, probe_type="boundary", outcome="HELD"):
    item.last_probed_cycle = cycle
    item.probe_count += 1
    item.last_probe_type = probe_type
    item.last_probe_outcome = outcome


class SelectionTests(unittest.TestCase):
    def test_unprobed_selected_before_repeatedly_probed(self):
        probed = Item("row-a", "closed", 0, last_probed_cycle=9,
                      probe_count=3, last_probe_type="boundary",
                      last_probe_outcome="HELD")
        fresh = Item("row-b", "passed", 1)
        self.assertEqual(select([probed, fresh]), [fresh])

    def test_least_recently_probed_first_within_stratum(self):
        older = Item("row-a", "closed", 0, last_probed_cycle=2,
                     probe_count=1)
        newer = Item("row-b", "closed", 1, last_probed_cycle=5,
                     probe_count=1)
        self.assertEqual(select([newer, older]), [older])

    def test_higher_stratum_waits_while_lower_stratum_stands(self):
        stale = Item("row-a", "closed", 0, last_probed_cycle=1,
                     probe_count=2)
        fresh = Item("row-b", "closed", 1)
        self.assertEqual(select([stale, fresh]), [fresh])

    def test_blocked_unverified_excluded_from_population(self):
        blocked = Item("row-a", "blocked-unverified", 0)
        eligible = Item("row-b", "closed", 1, last_probed_cycle=3,
                        probe_count=2)
        self.assertEqual(select([blocked, eligible]), [eligible])
        self.assertEqual(select([blocked]), [])

    def test_ties_break_by_oldest_closure_then_item_id(self):
        older = Item("row-b", "closed", 0)
        newer = Item("row-a", "closed", 2)
        self.assertEqual(select([newer, older]), [older])
        first = Item("row-a", "closed", 0)
        second = Item("row-b", "closed", 0)
        self.assertEqual(select([second, first]), [first])

    def test_rotation_no_repeat_until_lowest_stratum_exhausted(self):
        items = [Item(f"row-{n}", "closed", n) for n in range(4)]
        seen = []
        for cycle in range(1, 5):
            picked = select(items)[0]
            seen.append(picked.item_id)
            apply_probe(picked, cycle)
        self.assertEqual(sorted(seen), [f"row-{n}" for n in range(4)])
        fifth = select(items)[0]
        self.assertEqual(fifth.item_id, seen[0])
        self.assertEqual(fifth.probe_count, 1)


if __name__ == "__main__":
    unittest.main()
