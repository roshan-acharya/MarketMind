from langgraph.graph import StateGraph, END

from state import MarketMindState

from nodes.festival_node import festival_checker_node
from nodes.weather_node import weather_node
from nodes.tourism_node import tourist_node
from nodes.trend_node import trend_node
from nodes.campaign_node import campaign_node

# Create graph
builder = StateGraph(MarketMindState)

# Add nodes
builder.add_node("festival", festival_checker_node)
builder.add_node("weather", weather_node)
builder.add_node("tourism", tourist_node)
builder.add_node("trend", trend_node)
builder.add_node("campaign", campaign_node)

# Entry point
builder.set_entry_point("weather")

# Edges
builder.add_edge("weather", "festival")
builder.add_edge("festival", "trend")
builder.add_edge("trend", "tourism")
builder.add_edge("tourism", "campaign")
builder.add_edge("campaign", END)
# Compile graph
graph = builder.compile()