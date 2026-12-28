"""Deterministic preview fixture only. Monetary values are integer USD cents."""

from collections import Counter
from datetime import date, timedelta
from random import Random

from pydantic import BaseModel


class Order(BaseModel):
    id: str
    day: date
    customer: str
    product: str
    channel: str
    revenue: int


CHANNELS = ["Online store", "Retail stores", "Marketplace", "Social media"]
PRODUCTS = {
    "Studio headphones": 15900,
    "Pulse smartwatch": 12900,
    "Urban backpack": 8900,
    "Mini speaker": 5900,
    "Wireless earbuds": 9900,
    "Travel mug": 3500,
}
END = date(2026, 6, 30)


def generate() -> list[Order]:
    rng = Random(213)
    orders = []
    volumes = [
        23,
        32,
        28,
        20,
        29,
        34,
        30,
        38,
        25,
        28,
        36,
        39,
        31,
        26,
        35,
        38,
        30,
        32,
        41,
        34,
        28,
        36,
        43,
        37,
        32,
        43,
        39,
        33,
        36,
        41,
        28,
        33,
        30,
        42,
        39,
        27,
        32,
        40,
        48,
        42,
        36,
        41,
        38,
        33,
        45,
        52,
        47,
        39,
        44,
        48,
        41,
        36,
        45,
        57,
        52,
        46,
        50,
        59,
        53,
        62,
    ]
    for offset, count in enumerate(volumes):
        for _ in range(count):
            product = rng.choices(list(PRODUCTS), [24, 20, 17, 14, 13, 12])[0]
            orders.append(
                Order(
                    id=f"NR-{10001 + len(orders)}",
                    day=END - timedelta(days=59 - offset),
                    customer=f"C-{rng.randint(1000, 2699)}",
                    product=product,
                    channel=rng.choices(CHANNELS, [45, 27, 18, 10])[0],
                    revenue=PRODUCTS[product],
                )
            )
    return orders


ORDERS = generate()


def metrics(rows: list[Order]) -> dict[str, int]:
    revenue = sum(r.revenue for r in rows)
    return dict(
        revenue=revenue,
        orders=len(rows),
        customers=len({r.customer for r in rows}),
        average=(revenue + len(rows) // 2) // len(rows) if rows else 0,
    )


def breakdown(rows: list[Order], field: str) -> list[dict]:
    groups = Counter(getattr(r, field) for r in rows)
    return sorted(
        [
            dict(name=name, **metrics([r for r in rows if getattr(r, field) == name]))
            for name in groups
        ],
        key=lambda x: x["revenue"],
        reverse=True,
    )


def dashboard(days: int, channel: str | None) -> dict:
    def period(end: date) -> dict:
        rows = [
            r
            for r in ORDERS
            if end - timedelta(days=days) < r.day <= end
            and (not channel or channel == r.channel)
        ]
        daily = []
        for i in reversed(range(days)):
            day = end - timedelta(days=i)
            daily.append(dict(day=day, **metrics([r for r in rows if r.day == day])))
        return dict(total=metrics(rows), daily=daily, rows=rows[::-1])

    current = period(END)
    previous = period(END - timedelta(days=days))
    return dict(
        current=current,
        previous=previous,
        channels=breakdown(current["rows"], "channel"),
        products=breakdown(current["rows"], "product"),
        customers=breakdown(current["rows"], "customer"),
    )
