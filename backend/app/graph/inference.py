import json

from graph import graph


def main():

    state = {

        "business_profile": {
            "name": "Utsav Clothing",
            "industry": "Clothing",
            "location": "Kathmandu",
            "target_customer": "18-25 gents"
        },

        "campaign": {
            "start_date": "2026-07-25",
            "end_date": "2026-07-28",
            "objective": "Increase jeans sales",
            "budget": 50000
        },

        "weather": {},
        "festival": {},
        "holidays": [],
        "tourism": {},
        "trends": {},

        "seasonal_context": {},
        "market_context": {},
        "duration": '7',

        "campaign_report": {},

        "errors": []

    }

    print("=" * 80)
    print("Running MarketMind Graph...")
    print("=" * 80)

    final_state = graph.invoke(state)

    print("\n")
    print("=" * 80)
    print("FINAL STATE")
    print("=" * 80)

    print(
        json.dumps(
            final_state,
            indent=4,
            ensure_ascii=False
        )
    )


if __name__ == "__main__":
    main()