import requests

API_KEY = "fHCqRQzRcziTBohGshHeh68R"
URL = "https://www.searchapi.io/api/v1/search"


def get_related_queries(query, geo="NP", time="today 12-m"):
    params = {
        "engine": "google_trends",
        "q": query,
        "geo": geo,
        "time": time,
        "data_type": "RELATED_QUERIES",
        "api_key": API_KEY
    }

    response = requests.get(URL, params=params)
    data = response.json()

    if "error" in data:
        return {"error": data["error"]}

    result = {
        "top": [],
        "rising": []
    }

    related_queries = data.get("related_queries", {})

    for item in related_queries.get("top", []):
        result["top"].append({
            "query": item.get("query"),
            "value": item.get("value", item.get("values"))
        })

    for item in related_queries.get("rising", []):
        result["rising"].append({
            "query": item.get("query"),
            "value": item.get("value", item.get("values"))
        })

    return result