import requests

def weather_tool(state):

    location = state["business_profile"]["location"]
    start_date = state["campaign"]["start_date"]
    end_date = state["campaign"]["end_date"]

    geo_url = (
        f"https://geocoding-api.open-meteo.com/v1/search"
        f"?name={location}&count=1"
    )

    geo_response = requests.get(geo_url).json()

    latitude = geo_response["results"][0]["latitude"]
    longitude = geo_response["results"][0]["longitude"]

    weather_url = (
        "https://api.open-meteo.com/v1/forecast"
        f"?latitude={latitude}"
        f"&longitude={longitude}"
        "&daily=temperature_2m_max,"
        "temperature_2m_min,"
        "precipitation_sum,"
        f"&start_date={start_date}"
        f"&end_date={end_date}"
        "&timezone=auto"
    )

    weather_data = requests.get(weather_url).json()

    return weather_data

import json

def main():
    state = {
        "business_profile": {
            "location": "Kathmandu"
        },
        "campaign": {
            "start_date": "2026-07-26",
            "end_date": "2026-07-28"
        },
        "weather": {}
    }

    result = weather_tool(state)

    print("Location:", result["business_profile"]["location"])
    print("Campaign:")
    print(result["campaign"])

    print("\nWeather Result:")
    print(json.dumps(result["weather"], indent=4))


if __name__ == "__main__":
    main()