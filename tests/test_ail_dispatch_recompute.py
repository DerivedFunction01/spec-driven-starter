"""Drills for the autonomous_improvement_loop dispatch discipline:
the dispatch order of two rounds recomputed from the dispatch
ledger's per-item figures alone, over a fictional fixed ledger."""

import copy
import unittest

AGING_RATE = 2
DEBT_UNIT = 10
BOUNDED_AGE_BOUND = 2

ROUND_7_AXES = {
    "alpha": {"weight": 2, "deficit_balance": 0},
    "beta": {"weight": 1, "deficit_balance": 0},
}
ROUND_7_ITEMS = [
    {"item_id": "a1", "axis": "alpha", "track": "iterative",
     "enqueue_cycle": 3, "last_served_cycle": 5, "wait_cycles": 1,
     "service_units": 6},
    {"item_id": "a2", "axis": "alpha", "track": "iterative",
     "enqueue_cycle": 6, "last_served_cycle": 0, "wait_cycles": 0,
     "service_units": 6},
    {"item_id": "b1", "axis": "beta", "track": "iterative",
     "enqueue_cycle": 2, "last_served_cycle": 4, "wait_cycles": 2,
     "service_units": 5},
    {"item_id": "b2", "axis": "beta", "track": "iterative",
     "enqueue_cycle": 5, "last_served_cycle": 0, "wait_cycles": 1,
     "service_units": 5},
]
ROUND_8_ITEMS = [
    {"item_id": "a3", "axis": "alpha", "track": "iterative",
     "enqueue_cycle": 7, "last_served_cycle": 0, "wait_cycles": 0,
     "service_units": 12},
    {"item_id": "a4", "axis": "alpha", "track": "iterative",
     "enqueue_cycle": 7, "last_served_cycle": 0, "wait_cycles": 0,
     "service_units": 4},
    {"item_id": "b3", "axis": "beta", "track": "iterative",
     "enqueue_cycle": 6, "last_served_cycle": 0, "wait_cycles": 1,
     "service_units": 5},
    {"item_id": "b4", "axis": "beta", "track": "bounded",
     "enqueue_cycle": 4, "last_served_cycle": 0, "wait_cycles": 2,
     "service_units": 5},
]


def aged_priority(item):
    return item["wait_cycles"] * AGING_RATE


def head_key(item):
    return (-aged_priority(item), item["enqueue_cycle"], item["item_id"])


def is_gated(item):
    return (item["track"] == "bounded"
            and item["wait_cycles"] >= BOUNDED_AGE_BOUND)


def recompute_order(items, axes, cycle):
    """Recompute one round's dispatch order from the ledger figures."""
    items = copy.deepcopy(items)
    axes = copy.deepcopy(axes)
    for item in items:
        item["wait_cycles"] += 1
    for axis in axes.values():
        axis["deficit_balance"] += axis["weight"] * DEBT_UNIT
    pending = list(items)
    order = []

    def serve(item):
        pending.remove(item)
        axes[item["axis"]]["deficit_balance"] -= item["service_units"]
        item["last_served_cycle"] = cycle
        item["wait_cycles"] = 0
        order.append(item["item_id"])

    while pending:
        gated = [i for i in pending if is_gated(i)]
        if gated:
            serve(min(gated, key=head_key))
            continue
        live_axes = {i["axis"] for i in pending}
        axis = max(live_axes,
                   key=lambda a: axes[a]["deficit_balance"])
        head = min((i for i in pending if i["axis"] == axis),
                   key=head_key)
        serve(head)
    return order, axes


class DispatchRecomputeTest(unittest.TestCase):
    def test_round_seven_order_recomputes(self):
        order, axes = recompute_order(ROUND_7_ITEMS, ROUND_7_AXES, 7)
        self.assertEqual(order, ["a1", "a2", "b1", "b2"])
        self.assertEqual(axes["alpha"]["deficit_balance"], 8)
        self.assertEqual(axes["beta"]["deficit_balance"], 0)

    def test_round_eight_order_recomputes_from_carried_figures(self):
        _, axes = recompute_order(ROUND_7_ITEMS, ROUND_7_AXES, 7)
        order, axes = recompute_order(ROUND_8_ITEMS, axes, 8)
        self.assertEqual(order, ["b4", "a3", "a4", "b3"])
        self.assertEqual(axes["alpha"]["deficit_balance"], 12)
        self.assertEqual(axes["beta"]["deficit_balance"], 0)

    def test_a_narrated_order_does_not_recompute(self):
        order, _ = recompute_order(ROUND_7_ITEMS, ROUND_7_AXES, 7)
        self.assertNotEqual(order, ["a2", "a1", "b1", "b2"])
        self.assertNotEqual(order, ["b1", "b2", "a1", "a2"])


if __name__ == "__main__":
    unittest.main()
