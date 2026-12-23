import json
from weather_node import weather_node
from trend_node import trend_node


def main():

    # Dummy MarketMindState
    state = {

        "business_profile": {
            "name": "Utsav Clothing",
            "industry": "Clothing",
            "location": "Kathmandu",
            "target_customer": "18-25 gents"
        },


        "campaign": {
            "start_date": "2026-07-26",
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

        "campaign_report": {},

        "errors": []

    }


    # Run weather node
    result = weather_node(state)
    result=trend_node(result)


    



if __name__ == "__main__":
    main()